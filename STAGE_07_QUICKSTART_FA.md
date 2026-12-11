# آواخانه — Stage 07 (راه‌اندازی نسخه قابل ارائه)

این بسته **روی نسخه Stage 06** نصب می‌شود و فایل‌های MP3، حساب‌ها، داده‌های PostgreSQL، `.env` و Migrationها را تغییر نمی‌دهد.

## ۱) یک بار از کد نسخه فعلی Backup بگیر

```powershell
cd D:\projects\avakhane-stage-01
Compress-Archive -Path apps,config,frontend\src,scripts -DestinationPath .\backup-before-stage-07.zip
```

از پایگاه داده با pgAdmin و از پوشه `media` جداگانه بکاپ بگیر؛ این فایل ZIP فقط بکاپ کد است.

## ۲) ZIP ارتقا را استخراج کن

فایل `avakhane-stage-07-upgrade.zip` را در ریشه پروژه قرار بده:

```powershell
Expand-Archive -Path .\avakhane-stage-07-upgrade.zip -DestinationPath . -Force
```

## ۳) آماده‌سازی و آزمون

در PowerShell داخل VS Code:

```powershell
.\scripts\prepare-demo.ps1
```

اگر اجرای فایل‌های ps1 مسدود شد، فقط برای ترمینال فعلی:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
```

این اسکریپت سیستم را بررسی می‌کند، تست‌ها را اجرا می‌کند، React را Build می‌کند و وضعیت فایل‌های صوتی را گزارش می‌دهد. دیتابیس یا Media را تغییر نمی‌دهد.

## ۴) اجرای نسخه آفلاین تک‌پورت

```powershell
.\scripts\start-demo.ps1
```

**آدرس سایت:** `http://127.0.0.1:8000/`  
**آدرس مدیر:** `http://127.0.0.1:8000/admin/`

در این حالت `npm run dev` لازم نیست. باید PostgreSQL محلی فعال باشد و نسخه Build‌شده React از قبل آماده باشد.

## مشاهده نتیجه ممیزی به‌تنهایی

```powershell
.\.venv\Scripts\python.exe manage.py demo_audit
```

اگر خطایی گزارش شد، دستور فقط گزارش می‌دهد و چیزی را حذف نمی‌کند. اسکریپت `prepare-demo.ps1` با `--strict` اجرا می‌شود و اگر فایل مرجع مفقود باشد متوقف خواهد شد. فایل‌های بلااستفاده فقط شمرده می‌شوند، نه حذف.

سایر جزئیات در `docs/STAGE_07_RELEASE_GUIDE_FA.md`، `docs/TEST_MATRIX_FA.md` و `docs/DEMO_SCRIPT_FA.md` موجود است.
