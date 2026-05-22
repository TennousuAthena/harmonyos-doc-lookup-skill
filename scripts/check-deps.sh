#!/bin/bash

echo "Checking dependencies for harmonyos-doc-lookup..."
echo ""

check_command() {
  if command -v "$1" &> /dev/null; then
    echo "✓ $1 found: $(command -v "$1")"
    return 0
  else
    echo "✗ $1 not found"
    return 1
  fi
}

check_version() {
  local cmd=$1
  local min_version=$2
  local version_output=$($cmd --version 2>&1 | head -1)
  echo "  Version: $version_output"
}

ERRORS=0

echo "=== Required Tools ==="
check_command node || ERRORS=$((ERRORS + 1))
check_command npm || ERRORS=$((ERRORS + 1))
check_command npx || ERRORS=$((ERRORS + 1))

echo ""
echo "=== Version Info ==="
if command -v node &> /dev/null; then
  check_version node "18"
fi

if command -v npm &> /dev/null; then
  check_version npm ""
fi

echo ""
echo "=== Skill Directory ==="
SKILL_DIR="$HOME/.agents/skills/harmonyos-doc-lookup"
if [ -d "$SKILL_DIR" ]; then
  echo "✓ Skill directory exists: $SKILL_DIR"
else
  echo "✗ Skill directory not found: $SKILL_DIR"
  ERRORS=$((ERRORS + 1))
fi

echo ""
if [ $ERRORS -eq 0 ]; then
  echo "All dependencies satisfied!"
  exit 0
else
  echo "Missing $ERRORS required dependencies."
  exit 1
fi
