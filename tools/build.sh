#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
version=$(awk '$1=="zola"{print $2}' .tool-versions)
if command -v zola >/dev/null && [ "$(zola --version)" = "zola $version" ]; then
  exec zola build
fi

# The hosting build uses Linux x86-64. Other platforms use the local binary above.
if [ "$(uname -sm)" != "Linux x86_64" ]; then
  echo "Install Zola $version and run this command again." >&2
  exit 1
fi
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
archive="zola-v$version-x86_64-unknown-linux-musl.tar.gz"
curl --fail --location --silent --show-error --retry 2 \
  "https://github.com/getzola/zola/releases/download/v$version/$archive" -o "$tmp/$archive"
echo "7d77a4220a4f699cba2fc0e0c7859f780e887e269159ad4fab90e11ea16c906f  $tmp/$archive" | sha256sum -c -
tar xzf "$tmp/$archive" -C "$tmp" zola
"$tmp/zola" build
