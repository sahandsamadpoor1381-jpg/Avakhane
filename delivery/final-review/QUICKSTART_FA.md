# راه‌اندازی نسخه اول آواخانه روی Windows

این بسته **نسخه اولیه قابل اجرا** است؛ ثبت‌نام و آپلود کاربر عادی در مرحله بعد اضافه می‌شوند. برای اولین نصب کتابخانه‌های پایتون به اینترنت نیاز دارید؛ خود نسخه نمایشی بعد از نصب و افزودن داده‌ها می‌تواند به صورت محلی اجرا شود.

## گام ۱ — پیش‌نیازها

- Python 3.13 (با دستور `py -3.13 --version` بررسی کنید).
- PostgreSQL 14 یا جدیدتر (در حال اجرا روی لپ‌تاپ).
- PowerShell و ترجیحاً VS Code.

## گام ۲ — بازکردن پروژه

فایل ZIP را Extract کنید و PowerShell را در پوشه `avakhane-stage-01` باز کنید. دستورهای زیر را اجرا کنید:

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

نیازی به فعال‌سازی محیط مجازی نیست؛ دستورها مستقیماً از پایتون داخل `.venv` استفاده می‌کنند.

## گام ۳ — ساخت دیتابیس

از pgAdmin یا psql به PostgreSQL متصل شوید. این SQL را با رمز قوی دلخواه اجرا کنید:

```sql
CREATE USER avakhane_user WITH PASSWORD 'YOUR_UNIQUE_PASSWORD';
CREATE DATABASE avakhane_db OWNER avakhane_user;
```

فایل `.env` را باز کنید و مقادیر `DB_PASSWORD` و `DJANGO_SECRET_KEY` را تغییر دهید. برای تولید مقدار تصادفی Secret Key:

```powershell
.\.venv\Scripts\python.exe -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

کلید تولیدشده را فقط در `.env` ذخیره کنید. فایل `.env` در Git ثبت نمی‌شود.

## گام ۴ — ساخت جداول و ادمین

```powershell
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py createsuperuser
.\.venv\Scripts\python.exe manage.py seed_demo
```

آخرین دستور دو فایل صوتی **آزمایشی تولیدشده** را در سایت قرار می‌دهد؛ این فایل‌ها موسیقی یا پادکست واقعی نیستند و فقط برای تست Player هستند.

## گام ۵ — اجرای سایت

```powershell
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

- سایت: `http://127.0.0.1:8000/`
- پنل مدیر: `http://127.0.0.1:8000/admin/`
- تست: `.\.venv\Scripts\python.exe manage.py test`

در تست دیتابیس PostgreSQL باید اجازه ساخت پایگاه داده موقت وجود داشته باشد. اگر خطای permission گرفتید، پیام کامل را ارسال کنید؛ از دادن دسترسی دائمی اضافه به کاربر برنامه اجتناب می‌کنیم.

## خروجی این مرحله

صفحه اصلی واکنش‌گرا + جستجو + دسته‌بندی + جزئیات اثر + MP3 Player + پنل مدیر + دیتا آزمایشی.

**مرحله بعد:** ثبت‌نام، ورود و خروج اعضا؛ آپلود امن از طریق حساب شخصی؛ کنترل مالکیت آثار.
