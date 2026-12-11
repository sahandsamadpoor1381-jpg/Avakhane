# آواخانه — Stage 09.2 | Compact Listening Dock

## هدف
کم‌کردن ارتفاع Player در دسکتاپ و موبایل، بدون حذف کنترل‌های صف پخش، تکرار، پخش خودکار و مدیریت صدا. UI قبلی هدر و استودیو باقی می‌ماند و تنظیمات پخش به پنل جدا منتقل می‌شود.

## فایل‌های تغییر کرده
- `frontend/src/components/PlayerBar.jsx` — بازچینی Player، پنل تنظیمات و حالت باز/بسته موبایل
- `frontend/src/av-player-compact.css` — استایل جدید مستقل، واکنش‌گرا و قابل بازگشت
- `frontend/src/main.jsx` — واردکردن استایل جدید بعد از استایل‌های قبلی

هیچ API، Migration، دیتابیس، Media یا وابستگی npm تغییر نمی‌کند.

## نصب در PowerShell داخلی VS Code

ابتدا اجرای Django و Vite را متوقف کنید. ZIP را در پوشه اصلی پروژه قرار دهید.

```powershell
cd D:\projects\avakhane-stage-01
Compress-Archive -Path frontend\src -DestinationPath .\backup-before-stage-09-2.zip
Expand-Archive -Path .\avakhane-stage-09-2-compact-player.zip -DestinationPath . -Force
cd frontend
npm test
npm run build
cd ..
.\scripts\start-demo.ps1
```

در مرورگر `http://127.0.0.1:8000/` را باز کنید. اگر به جای آن Vite فعال است، `http://127.0.0.1:5173/` را باز کنید.

## تست دستی
1. دسکتاپ، عرض‌های 1366 و 1440: نوار Player متراکم، نام اثر بدون شکستن چیدمان، زمان/Seek و صدا قابل دسترس باشند.
2. موبایل، عرض‌های 320، 375 و 430: به طور پیش‌فرض Mini Player با عنوان/کاور/پخش/بازکردن/بستن نمایش داده شود؛ صفحه بیش از حد پوشانده نشود.
3. موبایل: دکمه تنظیمات Mini Player را باز کند؛ کنترل قبلی/بعدی، Seek، صدا، صف و تنظیمات را امتحان کنید.
4. تنظیمات: خاموش، تکرار همین اثر، تکرار کل صف و Auto Next را تک‌تک انتخاب کنید؛ وضعیت فعال واضح باشد.
5. Queue: روی مورد بعدی بزنید؛ آهنگ عوض شود. دکمه بستن صف و Escape باید کار کند.
6. صفحه‌های دیگر: جابه‌جایی بین Library، Podcasts و Studio نباید Player را قطع کند.
7. بستن کامل: پخش قطع و Mini Player پنهان شود.
8. در موبایل، منوی هدر، Player و پنل Queue را در حالت باز تست کنید؛ اسکرول افقی و هم‌پوشانی غیرعادی نداشته باشد.
9. کاربر خارج‌شده نباید به پخش پیش‌نویس خصوصی ادامه دهد (رفتار Stage 09.1 حفظ شود).

## محدودیت‌های بررسی در محیط ساخت
- ۸ تست JavaScript موجود با موفقیت اجرا شده است.
- فایل JSX با کامپایلر TypeScript از نظر نحوی بررسی شده است.
- CSS با tinycss2 بدون خطای نحوی اولیه بررسی شده است.
- به علت نبود وابستگی‌های npm در محیط ساخت، Build واقعی Vite و تست مرورگری روی پروژه زنده انجام نشده‌اند. انجام آن‌ها در ویندوز الزامی است.

## بازگشت به Stage 09.1

```powershell
cd D:\projects\avakhane-stage-01
Expand-Archive -Path .\backup-before-stage-09-2.zip -DestinationPath .\frontend -Force
cd frontend
npm run build
```

## بررسی درخواست ناموفق پادکست
در یکی از تصاویر DevTools یک درخواست ناموفق `podcasts/` دیده می‌شود. بدون کد وضعیت و متن پاسخ، علت آن قابل نتیجه‌گیری نیست. در Network روی درخواست قرمز کلیک و مقدار Status Code و Response را بررسی کنید؛ هم‌زمان خروجی ترمینال Django را ببینید.
