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