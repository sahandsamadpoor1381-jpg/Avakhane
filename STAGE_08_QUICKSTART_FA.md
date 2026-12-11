# آواخانه — Stage 08: بازطراحی بصری + رفع مجوز تست PostgreSQL

## هدف
اصلاح ناوبری، هدر، تجربه کشف آهنگ/پادکست، Player و استودیوی مدیریت آثار بدون تغییر Backend، دیتابیس یا فایل‌های کاربران.

## فایل‌های تغییرکرده
- `frontend/src/components/Icon.jsx` آیکون‌های SVG محلی و بدون وابستگی خارجی
- `frontend/src/components/SiteLayout.jsx` هدر جدید، لینک‌های فعال و منوی موبایل
- `frontend/src/components/PlayerBar.jsx` پخش‌کننده جدید با صف پخش بازشونده
- `frontend/src/components/TrackCard.jsx` کنترل پخش یکدست
- `frontend/src/pages/HomePage.jsx` فیلتر مستقل نوع موسیقی
- `frontend/src/pages/PodcastsPage.jsx` صفحه کشف پادکست با ساختار کامل و حالت خالی
- `frontend/src/pages/StudioPage.jsx` داشبورد، جدول آثار و دسترسی‌های سریع
- `frontend/src/redesign.css` استایل جدید و واکنش‌گرا
- `frontend/src/main.jsx` بارگذاری استایل جدید

## نصب روی Windows / VS Code

1. سرورهای Django و Vite را با `Ctrl+C` متوقف کن.
2. از پوشه `frontend/src` بکاپ بگیر و ZIP را در ریشه پروژه استخراج کن.

```powershell
cd D:\projects\avakhane-stage-01
Compress-Archive -Path frontend\src -DestinationPath .\backup-before-stage-08.zip
Expand-Archive -Path .\avakhane-stage-08-upgrade.zip -DestinationPath . -Force
```

3. به دیتابیس یا Migration دست نزن. فقط فرانت تغییر کرده است.
4. در ترمینال اول Django را روشن کن:

```powershell
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py runserver
```

5. در ترمینال دوم:

```powershell
cd D:\projects\avakhane-stage-01\frontend
npm test
npm run build
npm run dev
```

6. برای اجرای نسخه جدید روی یک پورت و بدون Vite، بعد از Build، `Ctrl+C` و از ریشه پروژه ` .\scripts\start-demo.ps1 ` را اجرا کن. این کار در حالت توسعه محلی و با PostgreSQL در حال اجراست.

## رفع خطای ساخت دیتابیس آزمایشی

اگر تست‌های Django با `permission denied to create database` خطا دادند، در pgAdmin Query Tool با حساب مدیر postgres به دیتابیس postgres وصل شو و برای همان نام نقش موجود در `.env` دسترسی موقت بساز (در این پروژه معمولاً `avakhane_user`):

```sql
ALTER ROLE avakhane_user CREATEDB;
```

سپس در VS Code:

```powershell
cd D:\projects\avakhane-stage-01
.\scripts\prepare-demo.ps1
```

پس از موفقیت تمام تست‌ها، دسترسی اضافی را بردار:

```sql
ALTER ROLE avakhane_user NOCREATEDB;
```

نکته: اگر نام کاربر دیتابیس در `.env` متفاوت است، همان نام را در دستور SQL استفاده کن. پس از لغو مجوز، اجرای مجدد تست‌ها بدون اعطای مجدد آن مجوز همچنان شکست می‌خورد؛ این رفتاری طبیعی است.

## چک‌های دستی
- هدر در ۱۴۴۰، ۷۶۸ و ۳۷۵ پیکسل به‌درستی نمایش داده شود؛ ناوبری موبایل باز و بسته شود.
- لینک «موسیقی» فقط نوع موسیقی را فیلتر کند و پادکست به‌طور مستقل نمایش داده شود.
- صف پخش از Player باز شود و تغییر آهنگ، مکث، قطع صدا و بستن Player صحیح باشد.
- استودیو آمار واقعی، فیلتر، ویرایش، حذف و پخش آهنگ را بدون خطا نشان دهد.
- حالت خالی و خطای پادکست درست کار کنند.
- ورود، ثبت‌نام، آپلود، Like و Playlist مانند نسخه قبل کار کنند.
- آزمون Django بعد از اعطای موقت CREATEDB موفق و وضعیت خروج ۰ باشد.

## وضعیت تست در محیط ساخت بسته
- ۶ تست موجود JavaScript: موفق
- بررسی parse همه ۲۷ فایل JS/JSX با parser TypeScript: موفق
- بررسی ساختار CSS جدید: موفق
- اجرای npm Build و تست مرورگر در ویندوز: هنوز نیازمند تأیید
- فایل‌های PostgreSQL، .env، media و migration تغییر نکرده‌اند.

## بازگشت (Rollback)
سرورها را متوقف کن؛ بکاپ `backup-before-stage-08.zip` را روی پروژه استخراج کن و `npm run build` را دوباره اجرا کن. دیتابیس نیازی به بازگشت ندارد.
