# Stage 07: Validate and compile the offline laptop demo. No database writes.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$python = Join-Path $root '.venv\Scripts\python.exe'
if (-not (Test-Path $python)) { throw 'Python .venv is missing. Open the project in VS Code and set up .venv first.' }
if (-not (Test-Path '.env')) { throw 'Missing .env. Copy .env.example and configure PostgreSQL credentials.' }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw 'npm was not found. Install Node.js 22+ for the build step.' }

Write-Host '1/5 - Django system check' -ForegroundColor Cyan
& $python manage.py check
if ($LASTEXITCODE -ne 0) { throw 'Django system check failed.' }
Write-Host '2/5 - Verify migrations are applied (no changes)' -ForegroundColor Cyan
& $python manage.py migrate --check
if ($LASTEXITCODE -ne 0) { throw 'Pending migrations. Review and apply them separately with manage.py migrate.' }
Write-Host '3/5 - Django regression tests' -ForegroundColor Cyan
& $python manage.py test
if ($LASTEXITCODE -ne 0) { throw 'Django tests failed.' }
Write-Host '4/5 - React tests and production build' -ForegroundColor Cyan
Push-Location (Join-Path $root 'frontend')
try {
    & npm test
    if ($LASTEXITCODE -ne 0) { throw 'React unit tests failed.' }
    & npm run build
    if ($LASTEXITCODE -ne 0) { throw 'React build failed.' }
} finally { Pop-Location }
Write-Host '5/5 - Read-only demo audit' -ForegroundColor Cyan
& $python manage.py demo_audit --strict
if ($LASTEXITCODE -ne 0) { throw 'Demo preflight detected missing files. Nothing was deleted.' }
Write-Host 'Demo ready for a browser smoke test: run scripts\start-demo.ps1' -ForegroundColor Green
