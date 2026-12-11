# آواخانه | Stage 13 — بسته‌بندی نهایی دانشگاهی

این بسته **خود پروژه اصلی نیست**؛ ابزار بسته‌بندی سورس موجود روی کامپیوتر شماست. سورس نهایی، دیتابیس و Media واقعی فقط روی لپ‌تاپ شما قرار دارند. پس از اجرای اسکریپت، خروجی‌های نهایی همان‌جا ساخته می‌شوند.

## فایل‌های داخل بسته

- `scripts/package-final.ps1` — ساخت آرشیو سورس عمومی و آرشیو خصوصی داده‌ها، مستقل از هم
- `delivery/docs/` — گزارش Word، ارائه PowerPoint/PDF، نمودار معماری و ERD، راهنمای روز دفاع
- این راهنما و `FINAL_ACCEPTANCE_FA.md`

## پیش‌نیاز

- پروژه موجود در `D:\projects\avakhane-stage-01`
- دو فایل پشتیبان از قبل: `delivery\backup\avakhane_db.dump` و `delivery\backup\avakhane_media.zip`
- فایل‌های React ساخته‌شده در `static\frontend\index.html` (قبلاً Build موفق گزارش شده)
- هیچ تغییری در دیتابیس یا Media اصلی ایجاد نمی‌شود.

## نصب بسته و ساخت خروجی

۱. فایل `Avakhaneh_Stage13_Final_Packaging_Toolkit.zip` را **داخل ریشه پروژه** کپی کنید.

۲. در VS Code / PowerShell اجرا کنید:

```powershell
cd D:\projects\avakhane-stage-01
Expand-Archive -Path .\Avakhaneh_Stage13_Final_Packaging_Toolkit.zip -DestinationPath . -Force
.\scripts\package-final.ps1
```

۳. اگر PowerShell اجرای اسکریپت را محدود کرد، فقط در همان نشست:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
.\scripts\package-final.ps1
```

## دو خروجی نهایی

| خروجی | مسیر | نوع انتشار |
|---|---|---|
| سورس + مستندات دانشگاهی | `delivery\final\AVAKHANEH_FINAL_SOURCE_AND_DOCS.zip` | قابل تحویل پس از بازبینی امنیتی |
| دیتابیس + فایل‌های صوتی | `delivery\final-private\AVAKHANEH_PRIVATE_DEMO_DATA.zip` | **خصوصی**؛ فقط در صورت لزوم و با مجوز |

آرشیو عمومی، `.env` واقعی، اطلاعات ورود، `node_modules`، `.venv`، `.git`، Dump دیتابیس و فایل‌های Media کاربر را شامل نمی‌شود. به‌جای `.env`، یک فایل نمونه با مقادیر placeholder تولید می‌کند. فایل‌های `demo_assets` نیز پیش‌فرض حذف شده‌اند؛ اگر مالکیت و مجوز بازتوزیع آنها قطعی است، می‌توان با `-IncludeDemoAssets` افزود.

> فایل‌های Word و PowerPoint را پیش از تحویل باز کنید و نام استاد، دانشگاه، درس و مشخصات لازم را درج کنید. همچنین محتوای مستندات و سورس را از نظر اطلاعات شخصی و مجوز تصاویر/صوت مرور کنید؛ فیلتر خودکار تضمین کامل محرمانگی نیست.

## پس از اجرا

برای مشاهده اندازه و تاریخ فایل‌ها:

```powershell
Get-ChildItem .\delivery\final, .\delivery\final-private -Filter *.zip |
    Select-Object FullName, Length, LastWriteTime
```

برای ثبت SHA-256 و تشخیص تغییرات آینده:

```powershell
Get-FileHash .\delivery\final\AVAKHANEH_FINAL_SOURCE_AND_DOCS.zip -Algorithm SHA256
Get-FileHash .\delivery\final-private\AVAKHANEH_PRIVATE_DEMO_DATA.zip -Algorithm SHA256
```

در ZIP عمومی یک `SOURCE_SHA256_MANIFEST.csv` نیز وجود دارد که Hash فایل‌های داخل بسته را فهرست می‌کند.

## نکته اجرای پروژه

روی لپ‌تاپ اصلی، پس از روشن بودن PostgreSQL:

```powershell
cd D:\projects\avakhane-stage-01
.\scripts\start-demo.ps1
```

آدرس: `http://127.0.0.1:8000/`. اجرای `npm run dev` برای ارائه الزامی نیست.

روی کامپیوتر **جدید** باید PostgreSQL، Python 3.11، وابستگی‌های `requirements.txt`، تنظیمات `.env` محلی، دیتابیس و Media جداگانه آماده شوند. راهنمای انگلیسی `HANDOFF_README.md` داخل آرشیو عمومی قرار دارد. `start-demo.ps1` برای اجرای اینترنتی/عمومی مناسب نیست؛ صرفاً دمو محلی است.
