# آواخانه — Stage 09.3 | Bottom Sheet و بررسی اجرای تک‌سروری

این بسته فقط `PlayerBar.jsx`، CSS مربوط به Player و یک اسکریپت بررسی خواندنی را اضافه/تغییر می‌دهد. دیتابیس، فایل‌های MP3 و API تغییر نمی‌کنند.

## نصب در VS Code (PowerShell)

سرورهای Vite و Django را متوقف کن و ZIP را در ریشه پروژه قرار بده.

```powershell
cd D:\projects\avakhane-stage-01
Compress-Archive -Path frontend\src\components\PlayerBar.jsx,frontend\src\av-player-compact.css -DestinationPath .\backup-before-stage-09-3.zip
Expand-Archive -Path .\avakhane-stage-09-3-ux-fix.zip -DestinationPath . -Force
cd frontend
npm test
npm run build
cd ..
.\scripts\start-demo.ps1
```

## ارزیابی نسخه تک‌سروری

در ترمینال دیگری، ابتدا `npm run dev` را با `Ctrl+C` متوقف کن. سپس اجرا کن:

```powershell
cd D:\projects\avakhane-stage-01
.\scripts\verify-single-port.ps1
```

با موفقیت این بررسی، HTML و JavaScript کامپایل‌شده React و API از پورت ۸۰۰۰ در دسترس‌اند؛ نیازی به Vite در جلسه ارائه نیست. اسکریپت آزمون هیچ فایلی را تغییر نمی‌دهد.

## سناریوهای QA

- عرض ۳۲۰، ۳۷۵، ۴۳۰ و ۷۶۸ پیکسل را با DevTools آزمایش کن؛ اسکرول افقی ناخواسته نباید باشد.
- Mini Player در موبایل باید محتوای صفحه را نپوشاند و با دکمه گسترش کنترل‌های کامل را نشان دهد.
- در موبایل، بازکردن صف پخش باید پنل مستقل از پایین صفحه نشان دهد؛ بخش فهرست قابل اسکرول باشد.
- پنل تنظیمات Repeat و Auto Next باید جداگانه باز شود و هم‌زمان با Queue باز نماند.
- Escape و لمس فضای تیره باید پنل را ببندند و پخش صدا را قطع نکنند.
- با Tab و Shift+Tab، فوکوس در پنل موبایل باقی بماند؛ با بستن پنل، فوکوس به دکمه بازکننده بازگردد.
- در دسکتاپ، پنل شناور صف و تنظیمات باید بالای Player نمایش داده شوند.
- حالت تکرار، Auto Next، بستن Player، قبلی/بعدی و Seek باید همچنان کار کنند.
- `npm test` و `npm run build` باید بدون خطا باشند.

## بازگشت به نسخه قبل

در ریشه پروژه:

```powershell
Expand-Archive -Path .\backup-before-stage-09-3.zip -DestinationPath . -Force
cd frontend
npm run build
```

**محدودیت تست:** ابزار بررسی فایل‌ها و تست‌های Node در محیط ساخت اجرا شده‌اند، ولی تست واقعی مرورگر و Vite Build باید روی ویندوز انجام شوند. این بسته فقط روی آخرین Stage 09.2 اعمال شود.
