#!/bin/bash
# Quick deployment script for Apple Standby Clock
set -euo pipefail

echo "🚀 Apple Standby Clock - Quick Deploy"
echo "======================================"

if [ ! -f "README.md" ] || [ ! -d "web-app" ] || [ ! -d "browser-extension" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

if [ -n "$(git status --porcelain)" ]; then
    echo "❌ Error: working tree is dirty — commit or stash changes first"
    git status --short
    exit 1
fi

read -p "Enter new version (e.g., 1.0.1): " VERSION
if ! echo "$VERSION" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$'; then
    echo "❌ Error: version must be semver X.Y.Z"
    exit 1
fi

# Update every version stamp (manifests + package.json + SW cache).
# Portable sed (no -i backup suffix needed on macOS/Linux).
for f in web-app/manifest.json browser-extension/manifest.json web-app/package.json; do
    sed -E "s/\"version\": \"[^\"]*\"/\"version\": \"$VERSION\"/" "$f" > "$f.tmp" && mv "$f.tmp" "$f"
done
sed -E "s/apple-standby-clock-v[0-9.]+/apple-standby-clock-v$VERSION/" web-app/sw.js > web-app/sw.js.tmp && mv web-app/sw.js.tmp web-app/sw.js

echo "✅ Version updated to $VERSION"

# Only stage the files this script intentionally changed.
git add web-app/manifest.json browser-extension/manifest.json web-app/package.json web-app/sw.js
git commit -m "v$VERSION: Ready for deployment"
git tag "v$VERSION"

BRANCH="$(git branch --show-current)"
echo "🌐 Pushing branch '$BRANCH' + tag (web app deploys from main via GitHub Pages)..."
git push origin "$BRANCH" --tags

echo "📋 Next steps:"
echo "1. ✅ Web app deploys automatically to GitHub Pages (main branch)"
echo "2. 🔌 For extension: cd browser-extension && zip -r extension.zip . -x '*.pem' '*.crx'"
echo "3. 🌟 Upload to Chrome Web Store developer console"
echo ""
echo "🎉 Deployment initiated! Check GitHub Actions for web app status."
