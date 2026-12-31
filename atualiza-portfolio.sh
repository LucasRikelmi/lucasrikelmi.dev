#!/usr/bin/env bash
# Traz a versão atual do portfólio, que vive em https://github.com/LucasRikelmi/portfolio.
# Uso: ./atualiza-portfolio.sh [pasta de uma cópia local]. Depois confira com "git status" e envie.
# Não mexe em lab/, demo/, codigo/ nem old/.
set -euo pipefail
cd "$(dirname "$0")"

origem="${1:-}"
if [ -z "$origem" ]; then
  origem="$(mktemp -d)"
  trap 'rm -rf "$origem"' EXIT
  git clone --quiet --depth 1 https://github.com/LucasRikelmi/portfolio "$origem"
fi
[ -f "$origem/js/main.js" ] || { echo "Não achei o portfólio em $origem" >&2; exit 1; }

for pasta in css js fontes imagens curriculo; do
  rm -rf "./$pasta"
  cp -R "$origem/$pasta" "./$pasta"
done
cp "$origem/index.html" "$origem/404.html" .
echo "Portfólio atualizado."
