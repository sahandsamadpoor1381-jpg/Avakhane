# آواخانه — Stage 10.1 / رفع تست‌های Django روی ویندوز

این پچ فقط دو فایل زیر را تغییر می‌دهد:

- `apps/audio/test_api.py`: تست API دسته‌بندی مستقل از ترتیب عنوان‌ها
- `apps/audio/management/commands/prepare_showcase.py`: بستن فایل MP3 و کاور پس از اعتبارسنجی، حتی هنگام خطا

هیچ Migration، تغییری در PostgreSQL، فایل‌های media یا React وجود ندارد.

## نصب در ترمینال PowerShell / VS Code

1. ZIP را در `D:\projects\avakhane-stage-01` بگذارید.
2. سرورهای در حال اجرا را متوقف کنید (برای خوانایی نتایج تست؛ الزامی برای پچ نیست).
3. از دو فایل اصلی پشتیبان بگیرید:

```powershell
cd D:\projects\avakhane-stage-01
Compress-Archive -Path .\apps\audio\test_api.py,.\apps\audio\management\commands\prepare_showcase.py -DestinationPath .\backup-before-stage-10-1.zip
```

4. استخراج:

```powershell
Expand-Archive -Path .\avakhane-stage-10-1-test-fix.zip -DestinationPath . -Force
```

5. ابتدا تنها دو کلاس تست را اجرا کنید:

```powershell
.\.venv\Scripts\python.exe manage.py test apps.audio.test_api.PublicApiTests.test_categories_endpoint apps.audio.test_stage10.ShowcaseCommandTests --verbosity 2
```

6. اگر موفق بودند، کل تست‌ها و بررسی انتشار:

```powershell
.\scripts\stage10-release-check.ps1
```

اگر دیتابیس آزمایشی هنوز به مجوز ایجاد نیاز داشت، فقط در سیستم توسعه مجوز `CREATEDB` را موقتاً بدهید و پس از پایان تست‌ها `NOCREATEDB` کنید. رمز دیتابیس را منتشر نکنید.

در صورت خطای Windows File Lock: لطفاً کل خروجی خطا را ارائه کنید؛ اطمینان حاصل کنید آنتی‌ویروس یا نرم‌افزار دیگر فایل موقت را نگه نداشته است. این پچ مدیریت هندل‌های بازشده در خود دستور را اصلاح می‌کند؛ موفقیت نهایی باید در ویندوز تست شود.
