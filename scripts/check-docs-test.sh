#!/usr/bin/env bash
# Testes de check-docs.sh.
set -euo pipefail
cd "$(dirname "$0")"

try() { # passa|falha arquivo...
  local want=$1 got=passa; shift
  printf '%s\n' "$@" | bash check-docs.sh 2>/dev/null || got=falha
  [ "$got" = "$want" ] || { echo "devia dar $want: $*" >&2; exit 1; }
}

try falha site/site.go
try falha site/public/index.html README.md
try falha scripts/test-go.sh go.mod
try falha site/docs/x.go
try passa site/site.go docs/ROADMAP.md
try passa docs/ROADMAP.md
try passa README.md AGENTS.md
try passa go.mod go.sum .github/workflows/ci.yml
try passa e2e/site_test.go
try passa ""
echo ok
