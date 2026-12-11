# آواخانه — Stage 02 (React + Django)

## قابلیت‌ها
- ثبت‌نام، ورود و خروج با Session Authentication جنگو
- CSRF محافظت‌شده، بدون نگهداری رمز یا توکن در LocalStorage
- ویرایش نام، نام خانوادگی و ایمیل پروفایل
- استودیوی شخصی: مشاهده، ایجاد، ویرایش و حذف آثار فقط متعلق به خود کاربر
- آپلود MP3 و کاور، انتشار یا ذخیره پیش‌نویس
- حفظ صفحه اصلی، Audio Player سراسری، دیتابیس و پنل مدیریت

## روش ارتقا (PowerShell داخلی VS Code)

**این بسته Overlay است؛ پروژه اصلی را پاک نکن.** اگر هنوز Backup مرحله اول را داری، نگهش دار؛ پیش از استخراج دوباره از کدهای فعلی Backup بگیر.

در پوشه `D:\projects\avakhane-stage-01` قرار بگیر:

```powershell
Compress-Archive -Path apps,config,frontend/src,frontend/vite.config.js,requirements.txt -DestinationPath .\backup-before-stage-02.zip
Expand-Archive -Path .\avakhane-stage-02-upgrade.zip -DestinationPath . -Force
```

پوشه `.venv`، فایل `.env`، پوشه `media` و دیتابیس PostgreSQL را دست‌نخورده نگه دار.

### Terminal 1 — Backend

```powershell
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py makemigrations --check --dry-run
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

در این نسخه مدل جدیدی تعریف نشده و به‌طور عادی Migration تازه‌ای لازم نیست.

### Terminal 2 — Frontend

```powershell
cd frontend
npm install
npm run dev
```

آدرس: `http://127.0.0.1:5173/`

### Terminal 3 — Test and Build

```powershell
cd D:\projects\avakhane-stage-01
.\.venv\Scripts\python.exe manage.py test
cd frontend
npm run build
```

اگر کاربر PostgreSQL مجوز ایجاد دیتابیس تست نداشت، نیاز است با اکانت مدیریتی PostgreSQL، مجوز `CREATEDB` مخصوص محیط توسعه را بررسی کنید. رمز دیتابیس را در گفتگو ارسال نکنید.

## سناریوهای مرورگری
1. ثبت‌نام در `/register/`؛ بعد از ثبت موفق وارد استودیو شو.
2. یک فایل MP3 معتبر در `/studio/new/` به حالت پیش‌نویس آپلود کن.
3. بررسی کن در صفحه عمومی نمایش داده نمی‌شود.
4. ویرایش کن و وضعیت را به «منتشرشده» تغییر بده.
5. در صفحه اصلی اثر را پیدا و پخش کن.
6. حساب را خارج کن، با کاربر دیگری وارد شو و مطمئن شو امکان ویرایش یا حذف اثر اول وجود ندارد.
7. `/profile/` را باز کن و نام و ایمیل را تغییر بده.
8. با اکانت مدیر وارد `/admin/` شو و مطمئن شو همه آثار همچنان قابل مدیریت‌اند.

## مسیرهای API
- `GET /api/auth/csrf/` دریافت cookie CSRF
- `GET /api/auth/me/` وضعیت حساب
- `POST /api/auth/register/` ثبت‌نام
- `POST /api/auth/login/` ورود
- `POST /api/auth/logout/` خروج
- `PATCH /api/auth/profile/` ویرایش پروفایل
- `GET /api/my/tracks/` آثار من
- `POST /api/my/tracks/` ایجاد اثر
- `GET/PATCH/DELETE /api/my/tracks/<id>/` جزئیات/ویرایش/حذف اثر متعلق به خود
- `GET /api/tracks/` فهرست عمومی آثار منتشرشده

## محدودیت‌های آگاهانه
- پیش‌نویس‌ها از API عمومی مخفی هستند، **اما در این نسخه محرمانه محسوب نمی‌شوند**؛ مسیر فایل در `media` ممکن است برای فرد دارای URL مستقیم قابل دسترسی باشد. برای محرمانگی واقعی باید فایل‌ها پشت endpoint کنترل‌دسترسی سرو شوند.
- تغییر فایل اصلی MP3 هنگام ویرایش مجاز نیست (برای آن، اثر تازه ثبت کن).
- ایمیل برای ورود استفاده نمی‌شود؛ تأیید و بازیابی رمز عبور هنوز ایجاد نشده است.
- کنترل تکرار تلاش‌های ورود (rate limiting)، مدیریت صف پردازش صوت، پاک‌سازی فایل‌های قبلی پس از تعویض کاور و تنظیمات Production خارج از Stage 02 هستند و قبل از استقرار عمومی باید رسیدگی شوند.
- تنها روی `127.0.0.1` و مرورگر محلی تست کن؛ استفاده عمومی نیازمند HTTPS، سرور مناسب و بازبینی امنیتی است.
