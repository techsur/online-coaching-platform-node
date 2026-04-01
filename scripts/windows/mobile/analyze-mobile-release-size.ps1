[CmdletBinding()]
param(
  [switch]$SkipClean,
  [switch]$SkipPubGet,
  [string]$TargetPlatform = "android-arm64",
  [switch]$BuildAppBundle = $true
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $PSScriptRoot))
$mobileAppPath = Join-Path $repoRoot "mobile-app-flutter"

Write-Host ""
Write-Host "[1] Mobile release size analysis" -ForegroundColor Cyan
Write-Host " - app -> $mobileAppPath"
Write-Host " - target platform -> $TargetPlatform"
Write-Host " - app bundle -> $BuildAppBundle"

Push-Location $mobileAppPath
try {
  if (-not $SkipClean) {
    Write-Host ""
    Write-Host "[2] flutter clean" -ForegroundColor Cyan
    flutter clean
  }

  if (-not $SkipPubGet) {
    Write-Host ""
    Write-Host "[3] flutter pub get" -ForegroundColor Cyan
    flutter pub get
  }

  Write-Host ""
  Write-Host "[4] Building release APK with size analysis" -ForegroundColor Cyan
  flutter build apk --release --target-platform $TargetPlatform --split-per-abi --analyze-size

  if ($BuildAppBundle) {
    Write-Host ""
    Write-Host "[5] Building release app bundle with size analysis" -ForegroundColor Cyan
    flutter build appbundle --release --analyze-size
  }

  Write-Host ""
  Write-Host "[6] Mobile size analysis complete" -ForegroundColor Cyan
  Write-Host " - review outputs under build\\ and the Flutter size analysis output"
  Write-Host " - use release artifacts, not debug install size, as the baseline"
}
finally {
  Pop-Location
}
