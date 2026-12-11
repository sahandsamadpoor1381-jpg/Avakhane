# Run the previously built React frontend through Django on a single port.
# This uses Django's DEVELOPMENT server, suitable only for a local university demo.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$python = Join-Path $root '.venv\Scripts\python.exe'
if (-not (Test-Path $python)) { throw 'Missing .venv Python interpreter.' }
if (-not (Test-Path '.env')) { throw 'Missing .env config.' }
if (-not (Test-Path 'static\frontend\index.html')) {
    throw 'React build is missing. Run scripts\prepare-demo.ps1 while connected to your installed npm dependencies.'
}
& $python manage.py check
if ($LASTEXITCODE -ne 0) { throw 'Django system check failed.' }
& $python manage.py demo_audit --strict
if ($LASTEXITCODE -ne 0) { throw 'Demo audit failed. Inspect missing referenced media before proceeding.' }
Write-Host 'Open http://127.0.0.1:8000/ in your browser.' -ForegroundColor Green
Write-Host 'Keep this terminal running. Stop the server with Ctrl+C.'
& $python manage.py runserver 127.0.0.1:8000 --noreload
