# مدل داده آواخانه — ERD (بر اساس مدل‌های Django تا Stage 09.3)

```mermaid
erDiagram
    USER ||--o{ AUDIO_TRACK : owns
    USER ||--o{ PODCAST_SERIES : owns
    USER ||--o{ PLAYLIST : owns
    USER ||--o{ TRACK_LIKE : gives
    CATEGORY ||--o{ AUDIO_TRACK : categorizes
    PODCAST_SERIES o|--o{ AUDIO_TRACK : contains
    AUDIO_TRACK ||--o{ TRACK_LIKE : receives
    PLAYLIST ||--o{ PLAYLIST_ITEM : contains
    AUDIO_TRACK ||--o{ PLAYLIST_ITEM : appears_in

    USER {
        int id PK
        string username
        string email
    }
    CATEGORY {
        int id PK
        string title UK
        string slug UK
    }
    AUDIO_TRACK {
        int id PK
        int owner_id FK
        int category_id FK
        int series_id FK_nullable
        string title
        string kind
        string status
        string audio_file_path
        string cover_path
        datetime created_at
    }
    PODCAST_SERIES {
        int id PK
        int owner_id FK
        string title
        text description
    }
    PLAYLIST {
        int id PK
        int owner_id FK
        string title
    }
    PLAYLIST_ITEM {
        int id PK
        int playlist_id FK
        int track_id FK
    }
    TRACK_LIKE {
        int id PK
        int user_id FK
        int track_id FK
    }
```

## ارتباط‌ها و قواعد

- `User → AudioTrack`: یک کاربر می‌تواند چند اثر داشته باشد؛ هر اثر یک مالک دارد.
- `Category → AudioTrack`: هر اثر یک دسته‌بندی دارد؛ حذف دستهٔ استفاده‌شده با `PROTECT` جلوگیری می‌شود.
- `PodcastSeries → AudioTrack`: ارتباط اختیاری است (`SET_NULL`)؛ حذف مجموعه، فایل صوتی اپیزود را حذف نمی‌کند. هر اپیزود متصل باید نوع `podcast` و مالک یکسان با مجموعه داشته باشد.
- `User → Playlist → PlaylistItem → AudioTrack`: رابطهٔ چندبه‌چند از طریق جدول واسط؛ زوج `playlist, track` یکتا است.
- `User → TrackLike → AudioTrack`: زوج `user, track` یکتا است.
- `kind`: `music | podcast | other`، و `status`: `draft | published`.
- فایل‌ها در Media Storage نگهداری می‌شوند؛ دیتابیس مسیر فایل و متادیتا را ذخیره می‌کند، نه بایت‌های صوت.

**توجه:** این دیاگرام منطقی است و همه فیلدهای داخلی مدل `auth.User` یا فیلدهای زمان‌سنجی را نشان نمی‌دهد. نسخه کامل ساختار دیتابیس از Migrationها قابل استخراج است.
