#!/bin/sh
# Gera o site e envia a pasta dist para a branch gh-pages (de onde o GitHub Pages publica).
set -e
cd "$(dirname "$0")/.."
npm run build
touch dist/.nojekyll
TMP=$(mktemp -d)
git worktree add -f "$TMP" --detach >/dev/null
cd "$TMP"
git checkout -q --orphan gh-pages-novo
git rm -rq --cached . >/dev/null 2>&1 || true
find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -R "$OLDPWD/dist/." .
git add -A
git commit -qm "publica site ($(date '+%d/%m/%Y %H:%M'))"
git push -qf origin HEAD:gh-pages
cd "$OLDPWD"
git worktree remove -f "$TMP"
git branch -D gh-pages-novo >/dev/null 2>&1 || true
echo "Publicado: https://d4v1dalves.github.io/PDGDFV/"
