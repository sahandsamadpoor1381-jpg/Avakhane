# آواخانه — Stage 10 | داده‌های نمایشی و شواهد تحویل

**پیش‌نیاز:** نصب موفق Stage 09.3، Python/Django، PostgreSQL و Node.js در VS Code روی ویندوز.

این بسته افزودنی است: مدل دیتابیس، APIها، React، `.env` و فایل‌های موجود را بازنویسی نمی‌کند. قبل از نصب، بکاپ کامل PostgreSQL و `media/` را از سیستم خودت بگیر؛ بکاپ کد به‌تنهایی کافی نیست.

## نصب

۱. سرورهای Django و Vite را متوقف کن و این ZIP را داخل `D:\projects\avakhane-stage-01` قرار بده.

```powershell
cd D:\projects\avakhane-stage-01
Compress-Archive -Path apps,config,frontend\src,scripts,docs -DestinationPath .\backup-before-stage-10.zip
Expand-Archive -Path .\avakhane-stage-10-delivery.zip -DestinationPath . -Force
```

۲. **اول فقط پیش‌نمایش داده‌ها را ببین** (نام کاربری موجود خودت را بگذار):

```powershell
.\.venv\Scripts\python.exe manage.py prepare_showcase --username samad12
```

این دستور هیچ داده‌ای ایجاد نمی‌کند. تنها اگر خروجی صحیح بود، ایجاد داده‌های نمونه را با تأیید خودت انجام بده:

```powershell
.\.venv\Scripts\python.exe manage.py prepare_showcase --username samad12 --apply
```

۳. نتیجه را با ابزار فقط‌خواندنی بررسی کن:

```powershell
.\.venv\Scripts\python.exe manage.py demo_audit --strict
```

۴. تست جامع و Build، همراه با ذخیره خروجی در `delivery/evidence/`:

```powershell
.\scripts\stage10-release-check.ps1
```

اگر تست Django خطای `permission denied to create database` داد، مجوز موقت `CREATEDB` کاربر دیتابیس را از حساب مدیر PostgreSQL بده، تست را اجرا کن و سپس `NOCREATEDB` کن. برای این کار رمز دیتابیس را برای کسی ارسال نکن. جزئیات در `docs/STAGE_10_RELEASE_CHECKLIST_FA.md` آمده است.

۵. اجرا و بررسی تک‌سروری (وقتی Vite خاموش است):

```powershell
.\scripts\start-demo.ps1
```

در **ترمینال دوم**:

```powershell
.\scripts\verify-single-port.ps1
```

مرورگر: `http://127.0.0.1:8000/`

## نتیجه ابزار داده‌سازی

- یک مجموعه پادکست با دو اپیزود منتشرشده
- یک پیش‌نویس قابل مشاهده فقط برای مالک
- دو پلی‌لیست نمونه (در صورت خالی‌بودن، بر اساس آثار موجود)
- یک پسندیدن نمونه
- استفاده از فایل‌های صوتی **تولیدشده برای نسخه اولیه آواخانه** در پوشه `demo_assets`؛ از آهنگ تجاری استفاده نمی‌شود.

اجرای دوباره داده‌ها را تکرار نمی‌کند و رکوردهای موجود با همان شناسه نمایشی را تغییر نمی‌دهد. هیچ داده موجودی حذف نمی‌شود. `--apply` به جدول‌ها و فایل‌های Media *داده جدید* اضافه می‌کند؛ بنابراین پیش از آن Backup بگیر.

## مدارک تحویل در `docs/`

- `STAGE_10_RELEASE_CHECKLIST_FA.md` — پذیرش نهایی و کنترل ریسک
- `ERD_STAGE10_FA.md` — موجودیت‌ها و روابط دیتابیس واقعی
- `DEMO_SCENARIO_STAGE10_FA.md` — سناریوی دفاع ۱۰ دقیقه‌ای و طرح جایگزین
- `FINAL_REPORT_SKELETON_FA.md` — ساختار گزارش کار، بدون ادعای تست تأییدنشده

## معیار پذیرش Stage 10

Stage 10 تنها زمانی تأیید می‌شود که: داده‌های نمونه با `/podcasts/` و `/studio/series/` مشاهده شوند؛ پیش‌نویس برای مهمان پنهان باشد؛ تست‌های Backend و Frontend و Build موفق باشند؛ `verify-single-port.ps1` با Vite خاموش پاس شود؛ و ورود، پخش، جستجو و ناوبری در حالت آفلاین به‌صورت دستی بررسی شوند.

**مهم:** بازشدن صفحه وب به‌تنهایی، موفقیت تمام APIها یا کارکرد آفلاین را ثابت نمی‌کند. نتیجه تست دستی را در گزارش ثبت کن.
