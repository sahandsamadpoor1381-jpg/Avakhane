# معماری آواخانه — نسخه قابل ارائه دانشگاهی

```text
مرورگر (React JavaScript / HTML5 Audio / CSS RTL)
          | HTTP, JSON, Cookie-based Session
          v
Django URL Router -> Django REST Framework APIs
          |                   |
          v                   v
PostgreSQL                File Storage
کاربران، آثار،                فایل MP3 و کاور
پسندها، پلی‌لیست‌ها،          (دریافت از مسیر کنترل‌شده)
مجموعه‌های پادکست
```

- **React/Vite:** کامپوننت‌ها، صفحه‌بندی، جستجو، وضعیت کاربر، پخش و صف صوت. Vite ابزار توسعه/Build است و برای نمایش نسخه Build‌شده نیاز نیست روشن باشد.
- **Django/DRF:** احراز هویت Session، CSRF، کنترل مالکیت و APIهای انتشار، ویرایش، پادکست، Playlist و پسندیدن.
- **PostgreSQL:** داده رابطه‌ای و Foreign Keyها؛ خود فایل MP3 در دیتابیس ذخیره نمی‌شود.
- **File Storage:** فقط مسیر فایل در دیتابیس ثبت می‌شود. برای MP3 و کاور درخواست از مسیر `/api/tracks/<id>/stream/` و `/cover/` عبور می‌کند تا مالکیت پیش‌نویس بررسی شود.

## سناریوی انتشار

کاربر وارد حساب می‌شود → فرم React فایل و اطلاعات را می‌فرستد → Django نشست و CSRF را بررسی می‌کند → Serializer فایل و داده را اعتبارسنجی می‌کند → File Storage فایل را نگهداری می‌کند و رکورد AudioTrack در PostgreSQL ثبت می‌شود → صفحه عمومی فقط آثار Published را برمی‌گرداند.

## سناریوی پخش

کاربر یک اثر را انتخاب می‌کند → React PlayerContext صف پخش را تنظیم می‌کند → HTMLAudioElement درخواست MP3 را به API می‌فرستد → Django دسترسی را بررسی می‌کند → سرور فایل را با `200` یا `206 Partial Content` ارائه می‌کند → Player پیشرفت، Seek، بعدی/قبلی و Repeat را مدیریت می‌کند.

## مدل‌های اصلی

- `User` (داخلی Django) : ۱ به چند `AudioTrack`، `Playlist` و `PodcastSeries`
- `Category` : ۱ به چند `AudioTrack`
- `PodcastSeries` : ۱ به چند `AudioTrack` (اختیاری؛ فقط پادکست)
- `Playlist` : ۱ به چند `PlaylistItem`، هر آیتم به یک `AudioTrack`
- `TrackLike` : هر کاربر/اثر حداکثر یک رکورد (Unique Constraint)

## مرزهای امنیتی

React صرفاً UI است و **مالکیت و مجوزها باید در Backend** کنترل شوند. درخواست‌های ویرایش و حذف با مالک واقعی مقایسه می‌شوند. مسیر `/media/` نباید به شکل عمومی سرو شود. این طراحی برای دموی محلی است نه سرویس عمومی پرترافیک.
