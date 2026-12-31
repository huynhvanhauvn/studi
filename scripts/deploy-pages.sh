#!/bin/sh
set -eu
cd "$(git rev-parse --show-toplevel)"
git fetch origin main gh-pages
src=$(git rev-parse origin/main)
parent=$(git rev-parse origin/gh-pages)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git archive "$src" > "$tmp/src.tar"
tar -xf "$tmp/src.tar" -C "$tmp"
(
  cd "$tmp"
  npm ci
  npm run build:ota
  VITE_BASE_PATH=/studi/ npm run build
  touch dist/.nojekyll
)
export GIT_INDEX_FILE="$tmp/index"
git --work-tree="$tmp/dist" add -f --all
tree=$(git write-tree)
commit=$(git commit-tree "$tree" -p "$parent" -m "Deploy Studi from $src")
git push origin "$commit:refs/heads/gh-pages"
