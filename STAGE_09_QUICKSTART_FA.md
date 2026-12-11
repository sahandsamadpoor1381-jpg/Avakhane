# آواخانه — Stage 09 / Listening Desk Redesign

## هدف
بازطراحی واقعی سه بخش **هدر، Player سراسری و استودیوی تولیدکننده** و اصلاح کارت پخش در صفحه جزئیات اثر، بدون تغییر APIها، دیتابیس، فایل‌های Media یا معماری React + Django.

## تغییرات
- **هدر**: لوگو با نشان موج، ناوبری فعال، دکمه‌های حساب و استودیو، وضعیت ON AIR، منوی موبایل و پشتیبانی از Escape.
- **Player**: کنسول شناور، کاور و مشخصات اثر، کنترل‌های مرکزی، Seek، Repeat سه‌حالته قابل انتخاب مستقیم (خاموش/یک اثر/همه)، Auto Next با سوییچ، حجم صدا، صف پخش، بستن کامل، وضعیت بارگذاری و خطا.
- **موبایل**: Player جمع‌وجور با پنل تنظیمات مستقل؛ صف پخش در پنل بازشونده.
- **استودیو**: نمای مرکزی با آمار واقعی، آخرین انتشار، فهرست مدیریتی، پیش‌نویس، جستجو و مرتب‌سازی، دسترسی سریع و حالت خالی کاربردی.
- **صفحه جزئیات اثر**: بخش جدید پخش اثر با ظاهر هماهنگ و نمایش تزئینی Waveform (این گراف نمای واقعی صوت نیست).

## فایل‌های درگیر
```
frontend/src/main.jsx
frontend/src/sonic.css
frontend/src/components/Icon.jsx
frontend/src/components/SiteLayout.jsx
frontend/src/components/PlayerBar.jsx
frontend/src/player/PlayerContext.jsx
frontend/src/pages/StudioPage.jsx
frontend/src/pages/TrackPage.jsx
```

## نصب روی پروژه فعلی — PowerShell در VS Code

1. ابتدا با `Ctrl+C` سرورهای Django و Vite را متوقف کنید.
2. فایل `avakhane-stage-09-upgrade.zip` را در مسیر `D:\projects\avakhane-stage-01` قرار دهید.
3. دستورها را **یکی‌یکی** اجرا کنید:

```powershell
cd D:\projects\avakhane-stage-01
Test-Path .\avakhane-stage-09-upgrade.zip
```

خروجی دستور دوم باید `True` باشد.

```powershell
Compress-Archive -Path frontend\src -DestinationPath .\backup-before-stage-09.zip
Expand-Archive -Path .\avakhane-stage-09-upgrade.zip -DestinationPath . -Force
```

`-Force` فایل‌های JSX هم‌نام را جایگزین می‌کند. این بسته به `.env`، PostgreSQL، پوشه `media`، فایل‌های Python یا Migrationها دست نمی‌زند. برای اجرای نسخه قبلی در صورت نیاز به بازگشت، از آرشیو پشتیبان سورس استفاده کن.

## اجرای تست‌ها

```powershell
cd D:\projects\avakhane-stage-01\frontend
npm test
npm run build
```

هر دو دستور باید با کد خروج صفر تمام شوند. در صورت خطا، متن کامل خطا را ارسال کنید و **تا رفع آن سراغ نسخه Demo نروید**.

سپس از ترمینال پروژه:

```powershell
cd D:\projects\avakhane-stage-01
.\scripts\start-demo.ps1
```

سایت باید روی `http://127.0.0.1:8000/` با نسخه Build‌شده React اجرا شود. Vite را در این حالت اجرا نکنید. برای توسعه می‌توانید جداگانه `npm run dev` اجرا کنید و `http://127.0.0.1:5173/` را باز کنید.

## چک‌لیست مرورگر

1. **Header:** در دسکتاپ هدر و صفحه فعال مشخص است؛ در عرض 375px منوی موبایل با دکمه باز و با Escape بسته می‌شود؛ ورود/خروج و استودیو کار می‌کنند.
2. **Player:** از فهرست آثار شروع به پخش کن. Pause/Resume، قبلی/بعدی، Seek، ولوم و بستن کامل را بررسی کن.
3. **Repeat:** خاموش، یک اثر، همه را به ترتیب انتخاب و پایان آهنگ در هر حالت را آزمایش کن. Repeat One باید همان اثر را از ابتدا پخش کند؛ Repeat All بعد از آخرین اثر به اول صف برگردد، اگر Auto Next فعال باشد.
4. **Auto Next:** آن را خاموش کن؛ با پایان اثر باید پخش متوقف شود (به‌جز زمانی که Repeat One فعال باشد). دوباره روشن کن؛ در پایان اثر به بعدی برود.
5. **Queue:** پنل صف باز شود، با Escape بسته شود و کلیک بر هر آیتم باعث انتخاب آن شود.
6. **Mobile:** در 375، 390 و 768px Player را از نظر خوانایی و پوشاندن محتوا بررسی کن. تنظیمات Repeat/Auto Next باید از دکمه «تنظیمات» قابل دسترس باشند.
7. **Studio:** با دو کاربر متفاوت وارد شو؛ آخرین انتشار، شمارنده‌ها، فیلترها، جستجو، پخش، ویرایش و حذف فقط آثار خود آن کاربر را بررسی کن.
8. **Track detail:** از صفحه اثر پخش را آغاز کن و هنگام تغییر صفحه مطمئن شو پخش ادامه دارد.
9. **Regression:** ثبت‌نام، آپلود MP3، مجموعه پادکست، Like و Playlist همچنان کار کنند.

## تست‌ها و محدودیت‌های بررسی
- بررسی نحوی فایل‌های JS/JSX با TypeScript Parser موفق بوده است.
- CSS با PostCSS بدون خطای Parsing بررسی شده است.
- شش تست واحد `audioUtils` و `playbackQueue` در محیط ساخت موفق بوده‌اند.
- **Build کامل Vite و تست مرورگری پروژه واقعی هنوز در این محیط اجرا نشده**؛ در ویندوز باید تأیید شوند.
- نمودار موج صفحه جزئیات تزئینی است، نه Waveform محاسبه‌شده از صوت واقعی.
- این بسته عمداً تغییر Backend، Migration یا وابستگی npm ندارد.

## بازگشت از تغییرات
از پوشه اصلی پروژه، در صورت نیاز ابتدا نسخه مرحله ۹ را کنار بگذار:

```powershell
Rename-Item .\frontend\src .\frontend\src-stage09
Expand-Archive -Path .\backup-before-stage-09.zip -DestinationPath .\frontend -Force
```

پس از بررسی وجود `frontend\src\main.jsx`، `npm run build` را مجدداً اجرا کن و سرور را راه‌اندازی کن. اگر نام `src-stage09` از قبل وجود داشت، نام متفاوتی انتخاب کن. **پایگاه داده و Media را بازنویسی نکن.**
