#!/usr/bin/env bash
# Usage: changed-skills.sh <before> <after>
# Prints, one per line and sorted, the skills touched between two commits that still exist at <after>.
# When <before> is not a known commit (e.g. the all-zeros SHA of a first push), prints every skill.
set -euo pipefail

if [ "$#" -ne 2 ]; then echo "usage: changed-skills.sh <before> <after>" >&2; exit 2; fi
before=$1
after=$2
root=${SKILLS_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}
cd "$root"

exists() { git cat-file -e "$after:skills/$1/package.json" 2>/dev/null; }

if [[ "$before" =~ ^0+$ ]] || ! git cat-file -e "$before^{commit}" 2>/dev/null; then
  names=$(git ls-tree --name-only "$after" skills/ | sed 's|^skills/||')
else
  names=$(git diff --name-only "$before" "$after" -- skills/ | cut -d/ -f2)
fi

printf '%s\n' "$names" | sort -u | while IFS= read -r name; do
  if [ -n "$name" ] && exists "$name"; then echo "$name"; fi
done
