#!/usr/bin/env bash
# Usage: publish-skill.sh <name> <suffix>   (needs REGISTRY_URL and REGISTRY_API_KEY)
#        publish-skill.sh --tag <name>-v<x.y.z>   (prints "<name> <major>", no request)
# Checks the skill, packs it and uploads it to the registry in the "skill" category,
# under the artefact id <package name with / replaced by ->-<suffix>.
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
root=${SKILLS_ROOT:-$(cd "$here/.." && pwd)}

if [ "${1:-}" = "--tag" ]; then
  tag=${2:?"usage: publish-skill.sh --tag <name>-v<x.y.z>"}
  name=${tag%-v*}
  version=${tag##*-v}
  if [ "$name" = "$tag" ] || [ -z "$name" ] || [ ! -f "$root/skills/$name/package.json" ]; then
    echo "no skill $name for tag $tag" >&2; exit 1
  fi
  actual=$(node -p "require(process.argv[1]).version" "$root/skills/$name/package.json")
  if [ "$actual" != "$version" ]; then
    echo "tag $tag does not match package version $actual" >&2; exit 1
  fi
  echo "$name ${version%%.*}"
  exit 0
fi

name=${1:?"usage: publish-skill.sh <name> <suffix>"}
suffix=${2:?"usage: publish-skill.sh <name> <suffix>"}

if [ -z "${REGISTRY_URL:-}" ]; then echo "REGISTRY_URL is not set" >&2; exit 1; fi
REGISTRY_API_KEY=$(printf '%s' "${REGISTRY_API_KEY:-}" | tr -d '[:space:]')
if [ -z "$REGISTRY_API_KEY" ]; then echo "REGISTRY_API_KEY is empty" >&2; exit 1; fi
registry=${REGISTRY_URL%/}

node "$here/check-skills.ts" "$root" --only "$name" >&2

package=$(node -p "require(process.argv[1]).name" "$root/skills/$name/package.json")
id=$(node -p "encodeURIComponent(process.argv[1].replaceAll('/', '-') + '-' + process.argv[2])" "$package" "$suffix")
artefact=$(node -p "decodeURIComponent(process.argv[1])" "$id")

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
(cd "$root" && npm pack --workspace "skills/$name" --pack-destination "$tmp" >&2)
tarball=$(ls "$tmp"/*.tgz)

curl -sS --fail-with-body -X POST "$registry/api/v1/artefacts/npm/$id" \
  -H "x-api-key: $REGISTRY_API_KEY" \
  -F category=skill \
  -F "file=@$tarball" >&2
echo >&2
echo "$artefact"
