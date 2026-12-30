# Y2BVERSE — Database Design

**Document:** 02 — Database Design  
**Version:** 0.1  
**Status:** Implemented

## 1. Database technology

The backend uses MySQL with Sequelize 6 and the `mysql2` driver. The Sequelize
instance and environment-variable validation are centralized in
`backend/src/config/database.js`. The Sequelize CLI reads the same connection
configuration for migrations.

## 2. `videos` table

The initial migration creates only the `videos` application table.

| Column | MySQL type | Rules |
|---|---|---|
| `id` | `BIGINT` | Primary key, auto-increment, not null |
| `youtube_video_id` | `VARCHAR(20)` | Unique, not null |
| `url` | `VARCHAR(500)` | Not null |
| `title` | `VARCHAR(255)` | Not null |
| `description` | `TEXT` | Nullable |
| `channel_name` | `VARCHAR(255)` | Nullable |
| `duration` | `VARCHAR(30)` | Nullable |
| `thumbnail_url` | `VARCHAR(500)` | Nullable |
| `created_at` | `DATETIME` | Not null, defaults to current timestamp |
| `updated_at` | `DATETIME` | Not null, defaults to current timestamp |

`youtube_video_id` has a unique index named
`videos_youtube_video_id_unique`. Sequelize updates the timestamp columns using
the database names `created_at` and `updated_at`.

The Sequelize CLI also maintains its `SequelizeMeta` migration-history table;
it contains migration bookkeeping, not application data.

## 3. Configuration

Copy `backend/.env.example` to `backend/.env` and set `DB_HOST`, `DB_PORT`,
`DB_NAME`, `DB_USER`, and `DB_PASSWORD`. `.env` files are ignored by Git; do not
commit database credentials.

For a local MySQL installation, create the database and a restricted application
user (replace the example password with a private local value):

```sql
CREATE DATABASE y2bverse CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'y2bverse_app'@'localhost' IDENTIFIED BY 'replace_with_a_local_password';
GRANT ALL PRIVILEGES ON y2bverse.* TO 'y2bverse_app'@'localhost';
```

Use the same database, user, password, host, and port values in `backend/.env`.
Run the following from the `backend` directory:

```sh
npm install
npm run db:test
npm run db:migrate
```

`npm run db:migrate:undo` rolls back the most recently applied migration.
Schema changes should be made in new migrations; do not use
`sequelize.sync({ alter: true })`.
