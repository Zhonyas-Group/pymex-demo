#!/usr/bin/env sh
# Construye el demo y lo publica en la rama gh-pages (GitHub Pages: "Deploy from a branch").
# Uso: npm run deploy
set -eu
cd "$(dirname "$0")/../.."
REPO_URL=$(git remote get-url origin)
NOMBRE=$(basename "$REPO_URL" .git)

npm run demo:test
DEMO_BASE="/${NOMBRE}/" npm run build
cp dist/index.html dist/404.html   # rutas del SPA (/dashboard, /salon-caribe…) al recargar
touch dist/.nojekyll

cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git -c user.name="$(git -C .. config user.name)" -c user.email="$(git -C .. config user.email)" \
  commit -q -m "Publicar demo ($(git -C .. rev-parse --short HEAD))"
git push -q -f "$REPO_URL" gh-pages
rm -rf .git
echo "Publicado en https://$(echo "$REPO_URL" | sed -E 's#.*github.com[:/]([^/]+)/.*#\1#' | tr 'A-Z' 'a-z').github.io/${NOMBRE}/"
