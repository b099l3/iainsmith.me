"""Serve the built site on loopback with the project's exact redirects."""
import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

root = Path(__file__).resolve().parents[1]
public = (root / 'public').resolve()
config = json.loads((root / 'vercel.json').read_text())
redirects = {r['source']: r for r in config['redirects']}


class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(public), **kwargs)

    def end_headers(self):
        for rule in config['headers']:
            if rule['source'] in ('/(.*)', urlsplit(self.path).path):
                for h in rule['headers']:
                    self.send_header(h['key'], h['value'])
        super().end_headers()

    def send_head(self):
        url = urlsplit(self.path)
        path = unquote(url.path).rstrip('/') or '/'
        if path in redirects:
            rule = redirects[path]
            target = urlsplit(rule['destination'])
            self.send_response(308 if rule['permanent'] else 307)
            self.send_header('Location', target._replace(query=url.query).geturl())
            self.end_headers()
            return None
        local = (public / path.lstrip('/')).resolve()
        if local.is_dir():
            local = (local / 'index.html').resolve()
        if public in local.parents and local.is_file():
            self.path = '/' + local.relative_to(public).as_posix()
            return super().send_head()
        self.send_response(404)
        if path.startswith('/api/'):
            self.end_headers()
            return None
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.end_headers()
        return (public / '404.html').open('rb')


if __name__ == '__main__':
    if not (public / 'index.html').exists():
        raise SystemExit('Build the site first with ./tools/build.sh')
    print('Preview at http://127.0.0.1:1111/')
    ThreadingHTTPServer(('127.0.0.1', 1111), Preview).serve_forever()
