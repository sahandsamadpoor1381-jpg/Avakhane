# آواخانه — Stage 03 (Like + Playlist + Media Security)

## محتوای تغییر
- درخواست‌های دسترسی به فایل‌های MP3 و کاور از `/api/tracks/<id>/stream/` و `/api/tracks/<id>/cover/` عبور می‌کنند.
- فایل‌های پیش‌نویس فقط برای صاحب اثر و مدیر مجاز هستند. مسیر عمومی `/media/` از URLهای Django حذف شده است.
- پخش صوت از HTTP Range (برای جلو/عقب بردن) پشتیبانی می‌کند.
- Like و لیست علاقه‌مندی‌ها به همراه Playlistهای شخصی در React و API اضافه شده‌اند.
- محدودسازی اولیه ۵ تلاش ناموفق ورود در ۱۵ دقیقه (براساس کاربر و IP) اضافه شده است.
- Migration شماره `audio.0002...` سه جدول جدید می‌سازد: TrackLike، Playlist، PlaylistItem.

## نصب در VS Code روی Windows

۱. هر دو سرور را متوقف کن. در پوشه ریشه پروژه هستی: `D:\projects\avakhane-stage-01`.

۲. از کدها نسخه پشتیبان بگیر (قبل از Extract):

```powershell
Compress-Archive -Path apps,config,frontend/src,templates -DestinationPath .\backup-before-stage-03.zip
```

۳. فایل `avakhane-stage-03-upgrade.zip` را داخل ریشه پروژه بگذار و استخراج کن:

```powershell
Expand-Archive -Path .\avakhane-stage-03-upgrade.zip -DestinationPath . -Force
```

۴. بررسی Backend و اعمال Migration (از ریشه پروژه):

```powershell
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py makemigrations --check --dry-run
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py test
```

۵. تست Build در ترمینال دیگر:

```powershell
cd frontend
npm run build
npm run dev
```

۶. Django در ترمینال اول:

```powershell
cd D:\projects\avakhane-stage-01
.\.venv\Scripts\python.exe manage.py runserver
```

آدرس Frontend: `http://127.0.0.1:5173/`

## تست دستی (دو حساب کاربری)

۱. با کاربر A یک MP3 منتشر و سپس Like کن؛ آن را در `/likes/` ببین.
۲. در `/playlists/` مجموعه‌ای بساز. از صفحه یک اثر آن را به Playlist اضافه کن؛ حذف از مجموعه را آزمایش کن.
۳. از حساب A خارج شو؛ با حساب B به Playlist متعلق به A دسترسی و ویرایش نداشته باش.
۴. با حساب A یک اثر را Draft کن. در حالت Guest، URL `/api/tracks/<id>/stream/` باید 404 بدهد و لینک قدیمی `/media/...` نیز در دسترس نباشد.
۵. همان Draft باید در استودیوی مالک نمایش داده شود و فقط مالک بتواند فایل صوتی‌اش را از مسیر مجاز دریافت کند.
۶. جابه‌جایی روی نوار Player را تست کن؛ پاسخ Range باید `206 Partial Content` باشد.
۷. اثر عمومی باید همچنان برای مهمان پخش شود.

## نکات مهم

- `.env`، `.venv` و پوشه `media` را حذف یا بازنویسی نکن. داده‌های فعلی باقی می‌مانند.
- فقط Django از روی URLهای خودش از Media محافظت می‌کند. در استقرار آنلاین نباید Nginx، CDN یا سرویس ذخیره‌سازی، `/media/` را بدون کنترل دسترسی منتشر کنند.
- این پیاده‌سازی Streaming برای ارائه محلی مناسب است؛ برای تعداد زیادی کاربر هم‌زمان نیاز به شیوه تحویل فایل کارآمدتر داریم.
- فایل‌های پیش‌نویس برای مالک و مدیر قابل دریافت‌اند، اما رمزگذاری نشده‌اند؛ به افراد خارج از محیط پروژه دسترسی مستقیم به دیسک نده.
- محدودسازی ورود از Cache محلی Django استفاده می‌کند. برای چند پردازش/چند سرور یا انتشار واقعی باید از Cache مشترک و حفاظت بیشتر استفاده شود.
- لینک فایل در فرم پیش‌فرض Django Admin ممکن است هنوز `/media/` باشد و در نسخه محافظت‌شده باز نشود. مدیریت و آپلود از پنل فعال است؛ لینک امن پخش از API و UI React در دسترس است.
- اگر `makemigrations --check --dry-run` تغییر دیگری پیشنهاد کرد، خروجی را بفرست و خودکار آن را اعمال نکن.
