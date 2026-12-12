#!/bin/sh
# Usage: tools/build-previews.sh nov-dec-2026   (needs cwebp)
set -e
cd "$(dirname "$0")/../assets"
mkdir -p view thumb
for f in "$1"/*.png "$1"/*.jpg; do
  [ -e "$f" ] || continue
  b=$(basename "${f%.*}")
  cwebp -quiet -q 84 -resize 1080 0 "$f" -o "view/$b.webp"
  cwebp -quiet -q 78 -resize 240 0 "$f" -o "thumb/$b.webp"
done
