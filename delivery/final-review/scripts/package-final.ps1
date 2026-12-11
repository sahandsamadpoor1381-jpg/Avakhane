# AVAKHANEH Stage 13 — safe local delivery packager
# Run from the project root: .\scripts\package-final.ps1
# Requires Windows PowerShell 5.1+; creates two SEPARATE ZIPs.
[CmdletBinding()]
param(
    [switch]$IncludeDemoAssets
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path.TrimEnd('\', '/')
Set-Location -LiteralPath $projectRoot

function Require-Path([string]$relative) {
    if (-not (Test-Path -LiteralPath (Join-Path $projectRoot $relative))) {
        throw "Required path missing: $relative. Run this script in the current AVAKHANEH project."
    }
}

@(
    'manage.py', 'requirements.txt', 'apps', 'config',
    'frontend\src', 'frontend\package.json',
    'scripts\start-demo.ps1', 'static\frontend\index.html'
) | ForEach-Object { Require-Path $_ }

$finalDirectory = Join-Path $projectRoot 'delivery\final'
$privateDirectory = Join-Path $projectRoot 'delivery\final-private'
$sourceZip = Join-Path $finalDirectory 'AVAKHANEH_FINAL_SOURCE_AND_DOCS.zip'
$privateZip = Join-Path $privateDirectory 'AVAKHANEH_PRIVATE_DEMO_DATA.zip'

New-Item -ItemType Directory -Force -Path $finalDirectory, $privateDirectory | Out-Null
$stage = Join-Path $env:TEMP ('avakhane-final-' + [guid]::NewGuid().ToString('N'))
$privateStage = Join-Path $env:TEMP ('avakhane-private-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path $stage, $privateStage | Out-Null

$excludeDirectories = @(
    '.git', '.venv', 'venv', 'node_modules', '__pycache__', '.pytest_cache',
    '.mypy_cache', '.ruff_cache', '.next', '.vite', 'dist', 'coverage',
    'staticfiles', '.cache', 'media', 'backup', 'evidence', 'tmp', 'temp', 'logs'
)
$excludeExtensions = @('.pyc','.pyo','.log','.zip','.rar','.7z','.dump','.sqlite3','.db','.pem','.p12','.pfx','.key','.env')
$excludeNames = @('id_rsa','id_ed25519','.env','.env.local','.env.production','.env.development','credentials.json','service-account.json')

function Is-Excluded([string]$relative) {
    $parts = @($relative -split '[\\/]')
    foreach ($part in $parts) {
        if ($excludeDirectories -contains $part.ToLowerInvariant()) { return $true }
        if ($part.StartsWith('.env', [System.StringComparison]::OrdinalIgnoreCase)) { return $true }
        if ($excludeNames -contains $part.ToLowerInvariant()) { return $true }
    }
    $name = [IO.Path]::GetFileName($relative).ToLowerInvariant()
    $ext = [IO.Path]::GetExtension($relative).ToLowerInvariant()
    if ($excludeExtensions -contains $ext) { return $true }
    if ($name -match '(secret|credentials|private[-_]key|database[-_]backup)' -and $ext -in @('.json','.yml','.yaml','.txt')) { return $true }
    return $false
}

function Copy-SafeFile([IO.FileInfo]$file) {
    $relative = $file.FullName.Substring($projectRoot.Length).TrimStart([char[]]@('\','/'))
    if (Is-Excluded $relative) { return }
    $destination = Join-Path $stage $relative
    $folder = Split-Path -Parent $destination
    if (-not (Test-Path -LiteralPath $folder)) {
        New-Item -ItemType Directory -Force -Path $folder | Out-Null
    }
    Copy-Item -LiteralPath $file.FullName -Destination $destination
}

try {
    Write-Host '1/5 Copying allowlisted source files (excluding secrets and build caches)...'
    $sourceFolders = @('apps','config','frontend','scripts','static','templates')
    if ($IncludeDemoAssets) { $sourceFolders += 'demo_assets' }
    # Walk directories explicitly, pruning node_modules/.venv/etc BEFORE traversal.
    foreach ($folder in $sourceFolders) {
        $path = Join-Path $projectRoot $folder
        if (-not (Test-Path -LiteralPath $path)) { continue }
        $pending = New-Object 'System.Collections.Generic.Stack[string]'
        $pending.Push($path)
        while ($pending.Count -gt 0) {
            $current = $pending.Pop()
            foreach ($entry in Get-ChildItem -LiteralPath $current -Force) {
                $relative = $entry.FullName.Substring($projectRoot.Length).TrimStart([char[]]@('\','/'))
                if (Is-Excluded $relative) { continue }
                if (($entry.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) { continue }
                if ($entry.PSIsContainer) { $pending.Push($entry.FullName) }
                else { Copy-SafeFile $entry }
            }
        }
    }
    $rootFiles = @('manage.py','requirements.txt','README.md','QUICKSTART_FA.md','README_REACT_FA.md','.gitignore')
    foreach ($fileName in $rootFiles) {
        $path = Join-Path $projectRoot $fileName
        if (Test-Path -LiteralPath $path -PathType Leaf) {
            Copy-SafeFile (Get-Item -LiteralPath $path)
        }
    }
    # Academic documents supplied by the Stage 13 toolkit and stored in delivery/docs.
    $docs = Join-Path $projectRoot 'delivery\docs'
    if (Test-Path -LiteralPath $docs) {
        $docDestination = Join-Path $stage 'delivery\docs'
        New-Item -ItemType Directory -Force -Path $docDestination | Out-Null
        Get-ChildItem -LiteralPath $docs -Recurse -File | ForEach-Object {
            $relative = $_.FullName.Substring($docs.Length).TrimStart([char[]]@('\','/'))
            if (-not (Is-Excluded $relative)) {
                $target = Join-Path $docDestination $relative
                New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
                Copy-Item -LiteralPath $_.FullName -Destination $target
            }
        }
    }

    # Deliberately create a SAFE template; never copy the real .env file.
    $example = @'
DJANGO_SECRET_KEY=REPLACE_WITH_A_NEW_LONG_RANDOM_LOCAL_SECRET
DJANGO_DEBUG=true
ALLOWED_HOSTS=localhost,127.0.0.1
DB_NAME=avakhane_db
DB_USER=avakhane_user
DB_PASSWORD=SET_ONLY_ON_THE_TARGET_MACHINE
DB_HOST=127.0.0.1
DB_PORT=5432
'@
    [IO.File]::WriteAllText((Join-Path $stage '.env.example'), $example + "`r`n", (New-Object Text.UTF8Encoding($false)))

    $handoff = @'
# AVAKHANEH — University delivery

This is the PUBLIC source-and-documentation archive. It intentionally does NOT contain:
- .env, local passwords, tokens, database credentials
- PostgreSQL dump, user data, uploaded media
- .venv, node_modules, .git or runtime caches

## Start on the prepared Windows presentation laptop
1. Keep PostgreSQL running, with the previously configured avakhane_db and local .env.
2. Run: `cd D:\projects\avakhane-stage-01`
3. Run: `.\scripts\start-demo.ps1`
4. Open: http://127.0.0.1:8000/

Vite is NOT required for the single-port demo because static/frontend contains the React build.

## Install on a NEW Windows machine
1. Install Python 3.11 and PostgreSQL 18.
2. Create the PostgreSQL role and database locally; DO NOT restore into an existing unrelated database.
3. Run: `py -3.11 -m venv .venv`
4. Run: `.\.venv\Scripts\python.exe -m pip install -r requirements.txt`
5. Run: `Copy-Item .env.example .env` and set fresh local secret/password values.
6. Restore the PRIVATE `avakhane_db.dump` into the intended EMPTY database using pgAdmin.
7. Unzip PRIVATE `avakhane_media.zip` into the project root (it contains the media folder).
8. Run: `.\scripts\start-demo.ps1`.

If no demo data is provided, run Django migrations and create your own user/content instead.
For future frontend development: `cd frontend`, `npm ci`, `npm run dev` (needs npm availability).

## Security and rights
Do not upload private backups, credentials, or media without the rights to redistribute them.
A Django development server is suitable only for local demonstration, not public hosting.

## QA evidence from user's last successful verification
- 45/45 Django tests, 8/8 JavaScript tests, Vite build PASS.
- 13 media references present; no missing/unreferenced files at the time of audit.
- Single-port and offline browser flows reported successful on the presentation laptop.
- Backup/restore record counts: 7 tracks, 1 podcast series, 2 playlists, 3 users.

Those results describe the checked version; any later code changes require rerunning QA.
'@
    [IO.File]::WriteAllText((Join-Path $stage 'HANDOFF_README.md'), $handoff, (New-Object Text.UTF8Encoding($false)))

    Write-Host '2/5 Creating public SHA-256 manifest...'
    $rows = @(Get-ChildItem -LiteralPath $stage -File -Recurse | Sort-Object FullName | ForEach-Object {
        [PSCustomObject]@{
            Path = $_.FullName.Substring($stage.Length).TrimStart([char[]]@('\','/')).Replace('\','/')
            Bytes = $_.Length
            SHA256 = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash
        }
    })
    if ($rows.Count -lt 10) { throw 'Unexpectedly small source package. Aborting.' }
    $manifestText = ($rows | ConvertTo-Csv -NoTypeInformation) -join "`r`n"
    [IO.File]::WriteAllText((Join-Path $stage 'SOURCE_SHA256_MANIFEST.csv'), $manifestText + "`r`n", (New-Object Text.UTF8Encoding($false)))

    # Validate that sensitive paths are absent before producing the public ZIP.
    foreach ($item in Get-ChildItem -LiteralPath $stage -Recurse -File -Force) {
        $relative = $item.FullName.Substring($stage.Length).TrimStart([char[]]@('\','/'))
        if ($relative -ne '.env.example' -and (Is-Excluded $relative)) {
            throw "Blocked sensitive filename from public package: $relative"
        }
    }

    Write-Host '3/5 Creating public source and documentation archive...'
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    if (Test-Path -LiteralPath $sourceZip) { Remove-Item -LiteralPath $sourceZip -Force }
    [IO.Compression.ZipFile]::CreateFromDirectory($stage, $sourceZip, [IO.Compression.CompressionLevel]::Optimal, $false)

    $publicArchive = [IO.Compression.ZipFile]::OpenRead($sourceZip)
    try {
        if ($publicArchive.Entries.Count -lt ($rows.Count + 1)) { throw 'Public ZIP entry count validation failed.' }
        # Validate every archive entry, not a partial regex that falsely matches .env.example.
        # Only the safe template at the ZIP root is permitted.
        $forbiddenEntries = @($publicArchive.Entries | Where-Object {
            $entryPath = $_.FullName.Replace('\', '/').TrimStart('/')
            $entryPath -ne '.env.example' -and (Is-Excluded $entryPath)
        })
        if ($forbiddenEntries.Count -gt 0) {
            throw "Forbidden file or directory detected in public ZIP: $($forbiddenEntries[0].FullName)"
        }
    }
    finally { $publicArchive.Dispose() }

    Write-Host '4/5 Checking PRIVATE demo backups...'
    $databaseDump = Join-Path $projectRoot 'delivery\backup\avakhane_db.dump'
    $mediaZip = Join-Path $projectRoot 'delivery\backup\avakhane_media.zip'
    $createdPrivate = $false
    if ((Test-Path -LiteralPath $databaseDump -PathType Leaf) -and (Test-Path -LiteralPath $mediaZip -PathType Leaf)) {
        if ((Get-Item -LiteralPath $databaseDump).Length -eq 0 -or (Get-Item -LiteralPath $mediaZip).Length -eq 0) {
            throw 'A private backup file is empty. Private package not created.'
        }
        # Copy existing backups as bytes; never regenerate from the live database.
        Copy-Item -LiteralPath $databaseDump -Destination (Join-Path $privateStage 'avakhane_db.dump')
        Copy-Item -LiteralPath $mediaZip -Destination (Join-Path $privateStage 'avakhane_media.zip')
        $privacyNote = 'PRIVATE: includes user records and media. Do NOT publish, email broadly, or push to GitHub. Share only with explicit authorization and via a secure channel.'
        [IO.File]::WriteAllText((Join-Path $privateStage 'PRIVATE_README.txt'), $privacyNote, (New-Object Text.UTF8Encoding($false)))
        if (Test-Path -LiteralPath $privateZip) { Remove-Item -LiteralPath $privateZip -Force }
        [IO.Compression.ZipFile]::CreateFromDirectory($privateStage, $privateZip, [IO.Compression.CompressionLevel]::Optimal, $false)
        $createdPrivate = $true
        Write-Host "PRIVATE archive created: $privateZip"
    }
    else {
        Write-Warning 'Database/media backup missing: PRIVATE demo archive skipped. Original public source is still packaged.'
    }

    Write-Host '5/5 Final outputs:'
    Get-Item -LiteralPath $sourceZip | Select-Object FullName, Length
    if ($createdPrivate) { Get-Item -LiteralPath $privateZip | Select-Object FullName, Length }
    Write-Host 'PUBLIC: share only after checking the source/docs and media licenses.'
    Write-Host 'PRIVATE: keep locally; provide to the instructor only if necessary and explicitly authorized.'
    Write-Host 'SUCCESS: packaging completed.'
}
finally {
    if (Test-Path -LiteralPath $stage) { Remove-Item -LiteralPath $stage -Force -Recurse }
    if (Test-Path -LiteralPath $privateStage) { Remove-Item -LiteralPath $privateStage -Force -Recurse }
}
