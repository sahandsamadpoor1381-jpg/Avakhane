# آواخانه — Stage 04: مجموعه پادکست + صفحه عمومی منتشرکننده

## امکانات

- ساخت، ویرایش و حذف مجموعه پادکست توسط مالک از طریق React.
- انتخاب مجموعه برای اثرهایی که نوعشان «پادکست» است.
- نمایش عمومی مجموعه **فقط وقتی حداقل یک قسمت منتشرشده دارد**.
- نمایش قسمت‌ها به‌ترتیب انتشار، با قابلیت پخش از Player سراسری.
- صفحه عمومی منتشرکنندگان فقط با آثار منتشرشده؛ اطلاعات محرمانه کاربران نمایش داده نمی‌شود.
- API و تست‌های بررسی مالکیت، CSRF، جلوگیری از نمایش پیش‌نویس و حذف ایمن مجموعه.

## نصب روی پروژه موجود (Windows PowerShell / VS Code)

1. Django و Vite را با `Ctrl+C` متوقف کن و ZIP جدید را کنار `manage.py` بگذار.
2. در ریشه پروژه فایل‌های کد را پشتیبان بگیر (فایل‌های داده و تنظیمات را حذف نکن):

```powershell
cd D:\projects\avakhane-stage-01
Compress-Archive -Path apps,config,frontend/src -DestinationPath .\backup-before-stage-04.zip
```

3. ZIP ارتقا را در ریشه استخراج کن (فایل‌های کد هم‌نام بازنویسی می‌شوند):

```powershell
Expand-Archive -Path .\avakhane-stage-04-upgrade.zip -DestinationPath . -Force
```

4. در ترمینال اول اجرا کن:

```powershell
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py makemigrations --check --dry-run
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py test
.\.venv\Scripts\python.exe manage.py runserver
```

5. در ترمینال دوم اجرا کن:

```powershell
cd D:\projects\avakhane-stage-01\frontend
npm run build
npm run dev
```

پس از Build می‌توان فرانت را از پورت ۸۰۰۰ نیز باز کرد؛ برای توسعه آدرس `http://127.0.0.1:5173/` مناسب‌تر است.

## مسیرهای جدید

| صفحه | URL |
| --- | --- |
| فهرست مجموعه‌های عمومی | `/podcasts/` |
| صفحه یک مجموعه | `/podcasts/<id>/` |
| صفحه عمومی سازنده | `/creators/<username>/` |
| مدیریت مجموعه‌های خودم | `/studio/series/` |
| فرم انتشار قسمت | `/studio/new/` |

### روند آزمایش

1. با حساب یک عضو وارد شو و به `/studio/series/` برو.
2. مجموعه‌ای به نام «روایت‌های شب» ایجاد کن.
3. در `/studio/new/` یک MP3 با `kind=podcast` بارگذاری و مجموعه ساخته‌شده را انتخاب کن.
4. ابتدا اثر را `draft` بگذار: مجموعه و این قسمت نباید در صفحات عمومی ظاهر شوند.
5. اثر را به `published` تغییر بده: مجموعه و قسمت در `/podcasts/` و `/podcasts/<id>/` نمایش داده شوند.
6. روی نام سازنده کلیک کن و `/creators/<username>/` را بررسی کن.
7. با کاربر دیگری تلاش کن شناسه مجموعه را از API خصوصی بخوانی یا تغییر دهی: باید 404 بگیری.
8. مجموعه را حذف کن: فایل‌های صوتی و آثار باقی می‌مانند و فقط ارتباط مجموعه از آن‌ها حذف می‌شود.
9. دوباره `manage.py test` و `npm run build` را اجرا کن.

## نکات مهم

- این ارتقا اطلاعات آثار و کاربران قبلی را پاک نمی‌کند.
- Migration جدید: `apps/audio/migrations/0003_podcastseries_audiotrack_series.py`.
- پرونده‌های `.env`، `media/` و دیتابیس PostgreSQL را دستکاری نکن.
- قبل از مهاجرت، تهیه پشتیبان از دیتابیس و فایل‌های MP3 نیز برای داده‌های ارزشمند توصیه می‌شود.
- اگر سایت روی ۸۰۰۰ قدیمی بود، پس از `npm run build` مرورگر را Refresh کن.
- ساختار سریال برای دوره دانشگاهی ساده نگه داشته شده و فعلاً شماره‌گذاری مستقل قسمت یا RSS Feed ندارد.
- Build و تست اجرایی روی لپ‌تاپ شما باید انجام شود؛ صحت آن‌ها از بررسی Syntax به‌تنهایی قابل نتیجه‌گیری نیست.
