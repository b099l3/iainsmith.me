"""Check the static output and the migration contract with standard Python."""
import csv
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
public = root / 'public'
origin = 'https://www.iainsmith.me'
config = json.loads((root / 'vercel.json').read_text())
rules = {r['source']: r for r in config['redirects']}
pages = {('/' + f.parent.relative_to(public).as_posix()).replace('/.', '/'): f
         for f in public.rglob('index.html')}
pages['/404'] = public / '404.html'


class Document(HTMLParser):
    def __init__(self, route, file):
        super().__init__()
        self.ids = set()
        self.tags = []
        self.route = route
        self.feed(file.read_text(encoding='utf-8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, (self.route, attrs['id'])
            self.ids.add(attrs['id'])
        self.tags.append((tag, attrs))

    def select(self, element, **filters):
        return [a for tag, a in self.tags if tag == element and
                all(a.get(k) == v for k, v in filters.items())]


docs = {path: Document(path, file) for path, file in pages.items()}


def check_link(source, href):
    url = urlsplit(urljoin(origin + source, href))
    assert url.hostname != 'iainsmith.me', (source, href)
    if url.netloc != urlsplit(origin).netloc or url.scheme != 'https':
        return
    path = unquote(url.path)
    assert path not in rules, (source, 'redirect', href)
    if path in docs:
        assert not url.fragment or unquote(url.fragment) in docs[path].ids, (source, href)
    else:
        assert (public / path.lstrip('/')).is_file(), (source, href)


for path, doc in docs.items():
    assert len(doc.select('h1')) == 1, path
    assert doc.select('meta', name='description')[0]['content'], path
    if path != '/404':
        assert [t['href'] for t in doc.select('link', rel='canonical')] == [origin + path], path
        assert doc.select('meta', property='og:url')[0]['content'] == origin + path
    assert bool(doc.select('meta', name='robots', content='noindex, follow')) == (path in ['/shop', '/404'])
    assert [s.get('src') for s in doc.select('script')] == (['/shop.js'] if path == '/shop' else [])
    check_link(path, doc.select('meta', property='og:image')[0]['content'])
    for tag, attrs in doc.tags:
        for attr in ['href', 'src']:
            if attr in attrs:
                assert not attrs[attr].startswith(('/api/', '/_next/'))
                if path != '/shop':
                    assert not attrs[attr].startswith('/shop')
                check_link(path, attrs[attr])
        if tag == 'img':
            assert 'alt' in attrs and int(attrs['width']) and int(attrs['height'])
            if 'srcset' in attrs:
                for candidate in attrs['srcset'].split(','):
                    check_link(path, candidate.strip().split()[0])

assert 'headshots' not in docs['/about'].ids
assert not any(a.get('href', '').startswith('/avatar') for a in docs['/about'].select('a'))

rows = list(csv.DictReader((root / 'tests/routes.csv').open(encoding='utf-8')))
assert len(rows) == 67
assert set(rules) == {r['Path'] for r in rows if 'redirect' in r['Proposed response'].lower()}
for r in rows:
    path, expected = r['Path'], r['Proposed response']
    if path in rules:
        rule = rules[path]
        assert rule['destination'] == r['Destination'] and path not in docs, path
        assert rule['permanent'] == (expected == 'Permanent redirect')
        check_link(path, rule['destination'])
    elif expected == '200':
        assert path in docs or (public / path[1:]).is_file(), path
    else:
        assert path not in docs and not (public / path[1:]).exists(), path

indexed = set(docs) - {'/404', '/shop'}
locations = [e.text for e in ET.parse(public / 'sitemap.xml').findall('.//{*}loc')]
assert sorted(locations) == sorted(origin + p for p in indexed)
assert origin + '/sitemap.xml' in (public / 'robots.txt').read_text()
feed = ET.parse(public / 'feed.xml').findall('channel/item')
assert ET.parse(public / 'feed.xml').find('channel/{http://www.w3.org/2005/Atom}link').get('href') == origin + '/feed.xml'
expected_posts = {p for p in indexed if p.startswith(('/blog/', '/writing/'))}
assert sorted(i.findtext('link') for i in feed) == sorted(origin + p for p in expected_posts)
for item in feed:
    url = item.findtext('link')
    assert item.findtext('guid') == (url.replace('//www.', '//') if '/blog/' in url else url)
    assert item.findtext('title') and item.findtext('pubDate')
entries = [a['href'] for a in docs['/writing'].select('a', **{'class': 'entry'})]
assert sorted(entries) == sorted(indexed - {'/', '/writing', '/work', '/about'})
assert len(docs['/'].select('a', **{'class': 'entry'})) == 3
assert len({a['data-id'] for _, a in docs['/shop'].tags if 'data-id' in a}) == 39
print(f'{len(indexed)} indexable pages + shop + 404, {len(rules)} redirects, {len(feed)} RSS items.')
print('Local checks passed. External API consumers and hosted responses require separate review.')
