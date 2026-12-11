# آواخانه — راهنمای Stage 05 (پایداری و UX)

این بسته **ارتقا (patch)** برای نسخه Stage 04 است، نه یک پروژه مستقل. دیتابیس، فایل‌های MP3، `.env` و کدهای Backend تغییر نمی‌کنند. هیچ Migration جدیدی وجود ندارد.

## تغییرات

1. اصلاح دیده‌نشدن نوشته دکمه «عضویت» هنگام Hover.
2. بازگرداندن ناوبری صفحات اصلی در نمایش موبایل؛ بهبود Focus و خوانایی.
3. مدیریت جداگانه خطای فهرست آثار و دسته‌بندی‌ها؛ دکمه «تلاش دوباره» درخواست‌های API را بدون Refresh کل صفحه تکرار می‌کند. **این اصلاح، قطع‌شدن واقعی Django را رفع نمی‌کند.** اگر Backend متوقف باشد، خطا تا روشن‌شدن آن باقی می‌ماند.
4. انتخاب فایل MP3 و کاور با ظاهر فارسی، Drag & Drop، نمایش نام و حجم فایل و پیش‌نمایش تصویر. محدودیت حجم سمت کاربر برای UX است؛ اعتبارسنجی امنیتی اصلی باید در Backend باقی بماند.
5. بهبود Player: وضعیت Buffering، زمان معتبر، کنترل Seek فقط بعد از مشخص‌شدن مدت، پیام خطا و Focus.
6. سه تست Node برای زمان پخش و Seek.

## نصب در VS Code (PowerShell)

**پیش‌نیاز:** Stage 04 از قبل نصب شده باشد.

1. هر دو سرور Django و Vite را با `Ctrl + C` متوقف کن.
2. فایل `avakhane-stage-05-upgrade.zip` را در ریشه `D:\projects\avakhane-stage-01` قرار بده.
3. در ترمینال VS Code، به ریشه برو:

```powershell
cd D:\projects\avakhane-stage-01
```

4. از فایل‌های تغییرپذیر نسخه قبلی Backup بگیر:

```powershell
Compress-Archive -Path frontend\src,frontend\package.json -DestinationPath .\backup-before-stage-05.zip
```

5. بسته را نصب کن (فایل‌های هم‌نام فرانت‌اند را بازنویسی می‌کند):

```powershell
Expand-Archive -Path .\avakhane-stage-05-upgrade.zip -DestinationPath . -Force
```

6. تست واحد و Build را اجرا کن:

```powershell
cd frontend
npm test
npm run build
```

7. Django و Vite را در **دو ترمینال جداگانه** اجرا کن:

ترمینال ۱، از ریشه پروژه:

```powershell
cd D:\projects\avakhane-stage-01
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py test
.\.venv\Scripts\python.exe manage.py runserver
```

ترمینال ۲:

```powershell
cd D:\projects\avakhane-stage-01\frontend
npm run dev
```

سایت را در `http://127.0.0.1:5173/` باز کن؛ Django روی پورت ۸۰۰۰ باید روشن باشد.

## چک‌لیست مرورگر

- [ ] دکمه «عضویت» در حالت عادی و Hover خوانا است.
- [ ] در DevTools با عرض ۳۷۵ پیکسل، لینک‌های کشف صداها، موسیقی و پادکست‌ها دیده می‌شوند.
- [ ] در صفحه اصلی وقتی Django قطع می‌شود، پیام خطا نمایش داده می‌شود؛ سپس پس از روشن‌کردن Django با «تلاش دوباره» اطلاعات برمی‌گردند **بدون Reload کامل صفحه**.
- [ ] آپلود MP3 معتبر و نمایش نام فایل کار می‌کند؛ فایل بزرگ و پسوند غیرمجاز پیام خطا دارند.
- [ ] انتخاب کاور پیش‌نمایش نشان می‌دهد؛ حذف انتخاب فایل کار می‌کند.
- [ ] پخش‌کننده هنگام انتقال بین صفحات قطع نمی‌شود؛ Pause/Resume، Seek، Volume و پایان پخش را تست کن.
- [ ] صفحات Stage 04، شامل مجموعه‌های پادکست و پروفایل عمومی، دچار Regression نشده‌اند.
- [ ] `npm test` و `npm run build` موفق‌اند، `manage.py test` نیز اجرا می‌شود.

## محدودیت‌ها و وضعیت تست

- تست‌های Node شامل ۳ آزمون در محیط ساخت اجرا شدند و موفق بودند.
- نحو فایل‌های JSX تغییر‌یافته بررسی شد و خطای پارس یافت نشد.
- `npm run build` و اجرای مرورگر در محیط ساخت امکان‌پذیر نبود، زیرا دسترسی به رجیستری npm برقرار نبود. اجرای آن‌ها در ویندوز ضروری است.
- قطع حقیقی Backend، اعتبارسنجی فایل توسط سرور، تست امنیتی آپلود و مقیاس‌پذیری همچنان به بررسی مستقل نیاز دارند.

## بازگشت به Stage 04

اگر ارتقا مشکلی ایجاد کرد، سرورها را متوقف کن و فایل‌های فرانت‌اندِ پشتیبان را روی نسخه جدید بازگردان. فایل‌هایی که در Stage 05 اضافه شده‌اند (`frontend/src/components/FilePicker.jsx`، `frontend/src/player/audioUtils.js` و `frontend/tests/audioUtils.test.js`) را فقط در صورت بازگشت کامل نسخه حذف کن. به دیتابیس یا فایل‌های Media دست نزن.
