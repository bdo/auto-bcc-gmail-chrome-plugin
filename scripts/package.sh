#!/bin/sh
# Builds the ZIP to upload to the Chrome Web Store, with only the files the extension needs.
set -eu
cd "$(dirname "$0")/.."
version=$(node -p "require('./manifest.json').version")
archive="dist/auto-bcc-rules-$version.zip"
mkdir -p dist
rm -f "$archive"
zip -q -X -r "$archive" manifest.json LICENSE _locales icons src -x '*.DS_Store'
echo "$archive"
