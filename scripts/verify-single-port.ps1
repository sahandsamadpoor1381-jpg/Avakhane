# Validate that the compiled React app is independently available through Django.
# Run scripts\start-demo.ps1 in another terminal first. This script is read-only.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$index = Join-Path $root 'static\frontend\index.html'
if (-not (Test-Path $index)) { throw 'Missing React build. Run npm run build from frontend first.' }
$port5173 = Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue
if ($port5173) {
    Write-Warning 'Vite appears to be running on port 5173. Stop npm run dev to verify single-port operation.'
    exit 2
}
$origin = 'http://127.0.0.1:8000'
try {
    $page = Invoke-WebRequest -Uri "$origin/" -UseBasicParsing -TimeoutSec 10
    if ($page.StatusCode -ne 200 -or $page.Content -notmatch '<div id="root"></div>') {
        throw 'Django did not return the compiled React entry page.'
    }
    $api = Invoke-WebRequest -Uri "$origin/api/tracks/" -UseBasicParsing -TimeoutSec 10
    if ($api.StatusCode -ne 200) { throw 'Audio API did not return HTTP 200.' }
    $buildContent = Get-Content -Raw -Path $index
    $asset = [regex]::Match($buildContent, '/static/frontend/assets/[^"'' ]+\.js')
    if (-not $asset.Success) { throw 'Compiled JS asset reference is missing from React index.html.' }
    $assetResult = Invoke-WebRequest -Uri ($origin + $asset.Value) -UseBasicParsing -TimeoutSec 10
    if ($assetResult.StatusCode -ne 200) { throw 'Compiled JS asset could not be served by Django.' }
    Write-Host 'PASS: React HTML, compiled JS and Django API work on port 8000 without Vite.' -ForegroundColor Green
} catch {
    Write-Error "Single-port smoke test failed: $($_.Exception.Message)"
    exit 1
}
