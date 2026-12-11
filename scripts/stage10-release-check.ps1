# Non-destructive final technical regression. Uses existing tests and build commands.
# DO NOT publish the transcript before reviewing it for local usernames and paths.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$python = Join-Path $root '.venv\Scripts\python.exe'
if (-not (Test-Path $python)) { throw 'Missing .venv Python interpreter.' }
if (-not (Test-Path '.env')) { throw 'Missing .env file.' }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw 'npm is not available in PowerShell.' }

$folder = Join-Path $root 'delivery\evidence'
New-Item -ItemType Directory -Force -Path $folder | Out-Null
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$log = Join-Path $folder "stage10-check-$stamp.txt"
$transcript = $false
try {
    Start-Transcript -Path $log -ErrorAction Stop | Out-Null
    $transcript = $true
    Write-Host '1/6 Django system check'
    & $python manage.py check
    if ($LASTEXITCODE -ne 0) { throw 'Django system check FAILED.' }
    Write-Host '2/6 Verify pending migrations'
    & $python manage.py migrate --check
    if ($LASTEXITCODE -ne 0) { throw 'Pending migrations. Stop and review them before demo.' }
    Write-Host '3/6 Django tests (requires PostgreSQL test-database privilege)'
    & $python manage.py test
    if ($LASTEXITCODE -ne 0) { throw 'Django test suite FAILED.' }
    Write-Host '4/6 Read-only media audit'
    & $python manage.py demo_audit --strict
    if ($LASTEXITCODE -ne 0) { throw 'Demo media audit FAILED.' }
    Write-Host '5/6 JavaScript unit tests and build'
    Push-Location (Join-Path $root 'frontend')
    try {
        & npm test
        if ($LASTEXITCODE -ne 0) { throw 'JavaScript unit tests FAILED.' }
        & npm run build
        if ($LASTEXITCODE -ne 0) { throw 'React production build FAILED.' }
    } finally { Pop-Location }
    Write-Host '6/6 Confirm built React entrypoint'
    if (-not (Test-Path (Join-Path $root 'static\frontend\index.html'))) {
        throw 'React build output missing: static/frontend/index.html'
    }
    Write-Host 'PASS: Technical Stage 10 checks completed. Manual browser/offline tests remain required.' -ForegroundColor Green
    Write-Host "Evidence log: $log"
} finally {
    if ($transcript) { Stop-Transcript | Out-Null }
}
