# Working on iainsmith.me

- Use the pinned Zola release. Read README.md for publishing conventions.
- Keep published paths, heading fragments, RSS IDs and static image paths stable.
- Keep the shopping list out of navigation and the sitemap. Preserve its storage key and item IDs.
- Run ./tools/build.sh and python3 tests/check.py. With Zola installed, run zola check --skip-external-links. Check changed layouts in a browser at phone and desktop widths.
- Keep generated output, private drafts and credentials out of commits. Describe changed routes and verification in the review notes.
- During migration review keep automatic deployments disabled. Publishing, merging and deployment require Iain’s approval.
