# آواخانه — مهاجرت به React (JavaScript)

## بدون حذف اطلاعات موجود

این یک بسته **ارتقای تدریجی** است: فایل‌های داخل ZIP را در ریشه `D:\projects\avakhane-stage-01` کپی و جایگزین کنید.
**هرگز** پوشه پروژه فعلی، فایل `.env`، دیتابیس PostgreSQL یا پوشه `media` را حذف نکنید.
مسیرهای قدیمی فقط به `/legacy/` و `/legacy/audio/<id>/` منتقل شده‌اند.

### تغییرات این مرحله

- React + JavaScript + Vite در پوشه `frontend/`
- Django REST Framework و API عمومی `/api/tracks/`، `/api/categories/`
- رابط جدید مبتنی بر همان طراحی مرحله اول
- Player پایین صفحه با امکان ادامه پخش در تغییر مسیرهای React
- هیچ تغییری در مدل‌ها، Migrationها، کاربران و داده‌های موجود ایجاد نشده است.

## پیش‌نیاز

- Python 3.11 موجود + همان `.venv`
- PostgreSQL موجود
- Node.js نسخه **22.12 یا بالاتر** (یا 20.19 یا بالاتر)

در ترمینال VS Code:

```powershell
node -v
npm -v
```

## یک‌بار نصب وابستگی‌ها

**ترمینال VS Code شماره ۱** در ریشه پروژه:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

**ترمینال VS Code شماره ۲** در ریشه پروژه:

```powershell
cd frontend
npm install
npm run dev
```

سپس سایت React را در `http://127.0.0.1:5173/` باز کنید.
پنل Django در `http://127.0.0.1:8000/admin/` باقی می‌ماند.
API در `http://127.0.0.1:8000/api/tracks/` قرار دارد.

اگر برای `npm` در PowerShell خطای ExecutionPolicy گرفتی، از `npm.cmd` استفاده کن.

## اجرای React از یک سرور Django (برای ارائه آفلاین)

بعد از نصب اولیه وابستگی‌های Node:

```powershell
cd frontend
npm run build
cd ..
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

اکنون UI React از `http://127.0.0.1:8000/` ارائه می‌شود و برای نمایش دیگر نیاز به Vite ندارید.
مسیرهای عمیق React مانند `/audio/1/` با Refresh نیز به UI React برمی‌گردند.
**این شیوه فقط برای دموی محلی با DEBUG=True است؛ استقرار واقعی نیازمند تنظیمات Production است.**

## تست‌ها

بسته ارتقا در این محیط از نظر Syntax پایتون و سلامت ZIP بررسی شد؛ اجرای کامل Django و Build مربوط به npm باید روی سیستم خودتان انجام شود.

```powershell
.\.venv\Scripts\python.exe manage.py test
```

ممکن است PostgreSQL برای ساخت دیتابیس تست، مجوز جداگانه بخواهد؛ مجوزهای گسترده و دائمی ندهید.

## نکات معماری

- در توسعه، Vite درخواست‌های `/api` و `/media` را به Django در 8000 Proxy می‌کند؛ CORS اضافی لازم نیست.
- API فعلاً **فقط خواندنی** است و آثار Draft را برنمی‌گرداند.
- React Router مسیر صفحات را مدیریت می‌کند و Player در Layout مشترک باقی می‌ماند.
- `/legacy/` صفحات قدیمی Django را حفظ می‌کند.
- API نوشتن، ثبت‌نام و آپلود کاربران، کار Stage 02 است.
