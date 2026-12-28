#!/usr/bin/env bash
# Falha quando o código muda e docs/ não muda junto.
# Uso: git diff --name-only <base> <PR> | scripts/check-docs.sh
# Ficam de fora: textos .md, testes, .github/ e go.mod/go.sum, que o Dependabot atualiza.
set -euo pipefail

docs=0; code=()
while IFS= read -r f; do
  case "$f" in
    docs/*) docs=1 ;;
    *.md | *_test.go | .github/* | go.mod | go.sum | "") ;;
    *) code+=("$f") ;;
  esac
done

if [ ${#code[@]} -gt 0 ] && [ $docs = 0 ]; then
  echo "O código mudou e docs/ não mudou. Atualize docs/ROADMAP.md e o que mais se aplicar (veja AGENTS.md)." >&2
  printf '  %s\n' "${code[@]}" >&2
  exit 1
fi
