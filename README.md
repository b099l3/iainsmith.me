# iainsmith.me

This is the Zola review branch. The previous site is at [d4ac9a7](https://github.com/b099l3/iainsmith.me/tree/d4ac9a71ec30c6c39f2b2960b6e900fa225451ef). Automatic Vercel Git deployments are disabled in this branch. Keep that setting in place throughout review.

## Preview locally

Use Zola 0.23.6. The build script can also fetch and verify the release on x86-64 Linux. Python 3 is only for the checks and optional local server.

```sh
./tools/build.sh
python3 tests/check.py
python3 tools/preview.py
```

Open [Home](http://127.0.0.1:1111/), [Writing](http://127.0.0.1:1111/writing), [Flutter Vikings](http://127.0.0.1:1111/blog/flutter-vikings-2022), [Work](http://127.0.0.1:1111/work), [About](http://127.0.0.1:1111/about) and [the shopping list](http://127.0.0.1:1111/shop). Rebuild to refresh. The server binds to loopback and simulates the exact redirects. Hosted URL handling still needs verification after approval.

With Zola installed, run `zola check --skip-external-links` and use `zola serve` for live editing. Use the Python preview for the redirects. Generated pages go in `public/`. No package install, JS build or database is involved.

## Write a post

Add one file such as `content/writing/out-on-the-bike.md`. The filename becomes the permanent address under `/writing`. Use a stable slug. Personal is the default.

```markdown
+++
title = "Out on the bike"
date = 2026-12-28
+++

A single paragraph is enough.
```

For technical posts add `[extra]` and then `tech = true` before the closing delimiter. Home lists the latest three dated pieces. Writing groups them automatically. RSS includes new personal and technical writing. The seven historical personal posts are explicitly excluded to prevent replay. Leave existing paths and GUIDs alone.

For a picture, place the original in `static/static/images/out-on-the-bike/` and use the public path.

```markdown
{{<photo src={"/static/images/out-on-the-bike/photo.jpg"} alt={"Describe what the picture shows"} />}}
```

The outer static directory is Zola's source root. The inner one preserves old URLs. The photo component creates smaller WebPs for large stills. Set `animated={true}` for multi-frame WebPs so the original animation plays. Keep sensitive material out of the repository and static tree, even for draft posts. Check names, dates, wording, photographs and alt text before sharing a preview.

## Review before release

- [ ] Approve the copy, especially About and Work. Sunstone is the public case study. No client outcome has been assumed. Confirm LinkedIn, booking links, profile links and the replacement for Read.cv.
- [ ] Use the [route checklist](tests/routes.csv) to distinguish the 24 retained addresses, ten page redirects, four retired routes, 12 shortcuts and six launch checks. The remaining 11 rows cover old API patterns. Absence from the static build does not establish whether external callers still use them.
- [ ] Review traffic and consumers, preserve required data and export view counts before any retirement. No service, database or credential needs to be deleted during cutover.
- [ ] Check an isolated shopping profile with sample saved data, both modes, copy and reset. The list is unlisted and public. Existing storage requires the same HTTPS www origin and browser profile.
- [ ] Record the last good production deployment and any changes on main since the baseline. After separate approval for hosting tests, check framework overrides, build command, output, headers, clean URLs, query strings, fragment redirects, XML feeds and actual 404 status. Decide when to enable automatic deployments. Merging the current configuration would leave them disabled.
- [ ] Only switch production with approval. Repeat critical links, RSS IDs and the original shopping list without resetting it. Restore the previous deployment if paths break, entries replay or saved state disappears. Retain the previous services until those checks pass.

## Conversion record

The one-time MDX conversion used the published files on the baseline. It is outside the build. Five technical posts, seven numbered issues and nine snippets retain their URLs. The two ambiguous Dart snippet titles now describe their examples. Four old blog-index links go directly to the technical list. Heading fragments are explicit. YouTube embeds are timestamped links where applicable. Goal cycle 5 now uses the three causeway photographs in its source directory. The old drafts, dated Now entry, original software and retired integrations remain available in Git history.

Only the shop uses JavaScript. Its 39 keys, four states and storage key come from the original shopping list. The templates generate its contents from `data/shop.json`. The article templates have no analytics, dynamic cards, email signup or API dependencies.
