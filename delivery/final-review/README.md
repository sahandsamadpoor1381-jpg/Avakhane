# آواخانه | Avakhaneh — Stage 01

A university audio-sharing platform, built with Django 5.2 LTS, PostgreSQL, Django templates, and vanilla JavaScript/HTML5 Audio.

**Stage 01 is a runnable starter, not the complete MVP.** It includes a Persian responsive home page, search/filter, track detail/player, Django Admin uploads, a PostgreSQL schema, MP3/cover validation, optional demo audio, and tests. User-facing signup and upload are planned for Stage 02.

## Prerequisites (Windows)

- Python **3.13** (with `py -3.13` available)
- PostgreSQL **14 or later** (a local PostgreSQL instance)
- Internet access **for first-time pip installation only**. Once installed and seeded, the university demo can run offline.
- VS Code (optional)

## Install

Open PowerShell inside this folder:

```powershell
.\scripts\setup.ps1
```

If your machine blocks local PowerShell scripts, run the equivalent commands manually instead of changing security policy:

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

### Create PostgreSQL user and database

In `psql` (signed in as a PostgreSQL administrator), use a unique local password:

```sql
CREATE USER avakhane_user WITH PASSWORD 'YOUR_UNIQUE_LOCAL_PASSWORD';
CREATE DATABASE avakhane_db OWNER avakhane_user;
```

Do not put the SQL above in the project code or commit passwords to Git. Put the password **only** in the untracked `.env` file.

Edit `.env`: set `DJANGO_SECRET_KEY` to a long random string and set `DB_PASSWORD` to the password just configured. You can generate a random key with:

```powershell
.\.venv\Scripts\python.exe -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

### Database and initial admin

```powershell
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py createsuperuser
```

Optional: populate two **original, synthesized test audio tracks**:

```powershell
.\.venv\Scripts\python.exe manage.py seed_demo
```

Run Django:

```powershell
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

- Website: <http://127.0.0.1:8000/>
- Django Admin: <http://127.0.0.1:8000/admin/>

To publish a track manually, create a category in Admin, then add an AudioTrack, choose its owner, upload a valid MP3, and set status to `published`.

## Validation and tests

```powershell
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py makemigrations --check --dry-run
.\.venv\Scripts\python.exe manage.py test
```

Django tests create a temporary PostgreSQL test database. `avakhane_user` may require `CREATEDB` for testing. If PostgreSQL rejects test database creation, a DBA can temporarily grant `CREATEDB` to your local development user and revoke it after tests. Do not grant it in production.

## Architecture

- `config/`: Django settings, root URL routing, WSGI, ASGI.
- `apps/core/`: home, search, filters and pagination.
- `apps/audio/`: audio and category models, detail page, file validators, admin, tests.
- `templates/`: RTL HTML views.
- `static/css/`: responsive styling; all assets are local, no CDN.
- `demo_assets/`: originally generated tones + covers; sample media only.
- `media/`: actual uploaded files (created at runtime and excluded from Git).
- PostgreSQL: user, category and audio metadata.

## Stage 01 security and limits

- The Admin interface is restricted by Django staff/superuser permissions.
- Only `published` tracks appear publicly.
- MP3 upload uses extension, file size, and parser validation; covers use image validation.
- File upload limits: MP3 50 MiB; cover 3 MiB.
- Media serving through Django is for local DEBUG mode only. It must be replaced with a properly configured media server for any public deployment.
- The local demo does not implement a copyright workflow, antivirus scanning, upload throttling or production-ready media isolation. Do not deploy publicly as-is.
- Frontend signup, uploads, likes and user profile editing are deliberately deferred to Stage 02+.

## Next steps

Stage 02: member signup/login/logout, member profile, secure self-service upload/update/delete, ownership tests.
Stage 03: likes, polished player, refined responsive UI, end-to-end integration and demo packaging.
