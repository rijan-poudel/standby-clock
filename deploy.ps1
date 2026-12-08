# Quick deployment script for Apple Standby Clock (PowerShell)
$ErrorActionPreference = 'Stop'

Write-Host "🚀 Apple Standby Clock - Quick Deploy" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan

if (-not (Test-Path "README.md") -or -not (Test-Path "web-app") -or -not (Test-Path "browser-extension")) {
    Write-Host "❌ Error: Please run this script from the project root directory" -ForegroundColor Red
    exit 1
}

if (git status --porcelain) {
    Write-Host "❌ Error: working tree is dirty — commit or stash changes first" -ForegroundColor Red
    git status --short
    exit 1
}

$version = Read-Host "Enter new version (e.g., 1.0.1)"
if ($version -notmatch '^\d+\.\d+\.\d+$') {
    Write-Host "❌ Error: version must be semver X.Y.Z" -ForegroundColor Red
    exit 1
}

foreach ($file in @("web-app/manifest.json", "browser-extension/manifest.json", "web-app/package.json")) {
    $content = Get-Content $file -Raw
    $content = $content -replace '"version": "[^"]*"', "`"version`": `"$version`""
    Set-Content $file $content
}
$sw = Get-Content "web-app/sw.js" -Raw
$sw = $sw -replace 'apple-standby-clock-v[0-9.]+', "apple-standby-clock-v$version"
Set-Content "web-app/sw.js" $sw

Write-Host "✅ Version updated to $version" -ForegroundColor Green

git add web-app/manifest.json browser-extension/manifest.json web-app/package.json web-app/sw.js
git commit -m "v$version`: Ready for deployment"
git tag "v$version"

$branch = (git branch --show-current).Trim()
Write-Host "🌐 Pushing branch '$branch' + tag..." -ForegroundColor Yellow
git push origin $branch --tags

Write-Host "`n📋 Next steps:" -ForegroundColor Cyan
Write-Host "1. ✅ Web app will deploy automatically to GitHub Pages (main branch)" -ForegroundColor Green
Write-Host "2. 🔌 For extension: cd browser-extension; Compress-Archive -Path * -DestinationPath extension.zip -Exclude *.pem,*.crx" -ForegroundColor Yellow
Write-Host "3. 🌟 Upload to Chrome Web Store developer console" -ForegroundColor Yellow
Write-Host ""
Write-Host "🎉 Deployment initiated! Check GitHub Actions for web app status." -ForegroundColor Green
