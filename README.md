[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/git/external?repository-url=https%3A%2F%2Fgithub.com%2Fb099l3%2Fiainsmith.me)

# iainsmith.me

- **Framework**: [Next.js](https://nextjs.org/)
- **Database**: [Vercel Storage](https://vercel.com/storage/postgres)
- **Deployment**: [Vercel](https://vercel.com)
- **Content**: [MDX](https://github.com/mdx-js/mdx)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)

## Learn More

I was highly inspired by [Lee Rob's blog](https://github.com/leerob/leerob.io) and used it as a starting point. I would recommend having a look at his [site](https://leerob.io/) and [YouTube channel](https://www.youtube.com/channel/UCZMli3czZnd1uoc1ShTouQw)

### Differences from lee's blog

- Added categories, e.g., Flutter, How to
- Added Strava integration to dashboard
- Added spinners to dashboard
- Added categories, title, and summary to search
- Added center image component
- Added caption image component
- Added info/warning/success/failure components
- Added Google Analytics
- Added a [now page](https://nownownow.com/about) - https://dawchihliou.github.io/now
- Changed Cons component to have a cross icon
- Changed font to Outfit
- Changed "Most Popular" to come from data
- Changed all Assets to webp

## Overview

- `data/*` - MDX data that is used for blogs, newsletters, and code snippets.
- `layouts/*` - The different page layouts each MDX category (blog, newsletter, snippets) uses.
- `lib/*` - Short for "library", a collection of helpful utilities or code for external services.
- `pages/api/*` - [API routes](https://nextjs.org/docs/api-routes/introduction) powering [`/dashboard`](https://iainsmith.me/dashboard), newsletter subscription, and post views.
- `pages/blog/*` - Static pre-rendered blog pages using MDX.
- `pages/dashboard` - [Personal dashboard](https://iainsmith.me/dashboard) tracking metrics.
- `pages/*` - All other static pages.
- `prisma/*` - My Prisma schema, which uses a PlanetScale MySQL database.
- `public/*` - Static assets including fonts and images.
- `scripts/*` - Build helpers for images, Contentlayer, RSS and the sitemap.
- `styles/*` - A small amount of global styles. I'm mostly using vanilla Tailwind CSS.

## Running Locally

```bash
$ git clone https://github.com/b099l3/iainsmith.me.git
$ cd iainsmith.me
$ yarn
$ yarn dev
```

Create a `.env` file similar to [`.env.example`](https://github.com/b099l3/iainsmith.me/blob/main/.env.example).

## SEO checks

Run `yarn lint`, `yarn build`, then `yarn test:seo`. The SEO checks inspect the
production HTML, sitemap and RSS feed for canonical consistency, broken internal
links and accidental indexing of draft previews or empty categories.

For browser verification, open `/blog?utm_source=test` and an article with a
tracking query, then follow one of its heading links. The canonical and `og:url`
should remain the clean `https://www.iainsmith.me` page URL after hydration and
navigation. Draft URLs remain accessible with `noindex, follow`.

## Cloning / Forking

Please review the [license](https://github.com/b099l3/iainsmith.me/blob/main/LICENSE.txt) and remove all of my personal information (resume, blog posts, images, etc.).

## Making a new post?

- create mdx file in /data/blog/<slug>
- add the meta data, can use the snippet `newpost`:

```
  ---
  title: 'The future-proof solution to manage your Flutter versions: global, FVM, or asdf-vm?'
  publishedAt: '2022-01-26'
  summary: 'Want to try the latest Flutter version but don't want your existing projects to break? Want to have a consistent environment across the dev team? Want to future-proof your dev environment? Let me show you how...'
  image: '/static/images/future-proof-your-flutter-env/banner.webp'
  category: 'Flutter'
  ---
```

- Put the original banner under `public/static/images/<slug>/` and reference its original URL in the front matter and MDX.

## Responsive images

Keep the original files and URLs. `yarn dev` and `yarn build` run `yarn images`
automatically. Run it again after replacing an original while the server is
running. It writes WebPs to `public/generated-images/` and a lookup table to
`lib/generated-images.json`. Both outputs are ignored by Git.

The script scans JPEGs, PNGs and WebPs in `public/static/images/`, plus the
two current avatar files. It skips animations and files under 24 KiB. Article
variants stop at 1344px or the original width, whichever is smaller.

Use the existing MDX image components or `components/StaticImage` with a
local path, dimensions and alt text. The component keeps Next's loading
behaviour and directs the browser to static files. Use the original path for
download and sharing links. Remote images still use the configured loader.

After building, check `/newsletter/5` on desktop and mobile. The banner should
load before scrolling, later photos should load near the viewport, and local
photos should use static URLs. Check `/about` for the full-size headshot links.
