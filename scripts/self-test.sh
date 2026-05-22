#!/bin/bash

echo "=== HarmonyOS Doc Lookup Self-Test ==="
echo ""

SKILL_DIR="$HOME/.agents/skills/harmonyos-doc-lookup"
SCRIPTS_DIR="$SKILL_DIR/scripts"
DOCS_DIR="$SKILL_DIR/docs"

ERRORS=0

check_file() {
  if [ -f "$1" ]; then
    echo "✓ $2"
  else
    echo "✗ $2 (missing: $1)"
    ERRORS=$((ERRORS + 1))
  fi
}

check_dir() {
  if [ -d "$1" ]; then
    echo "✓ $2"
  else
    echo "✗ $2 (missing: $1)"
    ERRORS=$((ERRORS + 1))
  fi
}

echo "=== Directory Structure ==="
check_dir "$SKILL_DIR" "Skill directory"
check_dir "$SCRIPTS_DIR" "Scripts directory"
check_dir "$DOCS_DIR" "Docs directory"
check_dir "$SKILL_DIR/references" "References directory"
check_dir "$SKILL_DIR/agents" "Agents directory"

echo ""
echo "=== Required Files ==="
check_file "$SKILL_DIR/SKILL.md" "SKILL.md"
check_file "$SCRIPTS_DIR/fetch-docs.ts" "fetch-docs.ts"
check_file "$SCRIPTS_DIR/html-to-markdown.ts" "html-to-markdown.ts"
check_file "$SCRIPTS_DIR/fetch-catalog.ts" "fetch-catalog.ts"
check_file "$SCRIPTS_DIR/update-kb.ts" "update-kb.ts"
check_file "$SCRIPTS_DIR/update-all.ts" "update-all.ts"
check_file "$SCRIPTS_DIR/check-deps.sh" "check-deps.sh"
check_file "$DOCS_DIR/manifest.json" "manifest.json"
check_file "$SKILL_DIR/references/api-cookbook.md" "api-cookbook.md"
check_file "$SKILL_DIR/references/metadata-schema.md" "metadata-schema.md"

echo ""
echo "=== Manifest Validation ==="
if [ -f "$DOCS_DIR/manifest.json" ]; then
  if command -v jq &> /dev/null; then
    if jq empty "$DOCS_DIR/manifest.json" 2>/dev/null; then
      echo "✓ manifest.json is valid JSON"
    else
      echo "✗ manifest.json is invalid JSON"
      ERRORS=$((ERRORS + 1))
    fi
  else
    echo "⚠ jq not available, skipping JSON validation"
  fi
fi

echo ""
if [ $ERRORS -eq 0 ]; then
  echo "All self-tests passed!"
  exit 0
else
  echo "Failed $ERRORS self-tests."
  exit 1
fi
