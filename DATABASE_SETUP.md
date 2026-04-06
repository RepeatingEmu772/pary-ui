# PostgreSQL Database Setup Guide

## What I Need From You

To complete the database setup, I need you to provide:

### Option 1: Use Prisma Dev (Easiest for local development)
Prisma provides a free local PostgreSQL instance that runs in your terminal:

```bash
npx prisma dev
```

This will start a local database and automatically set up the `DATABASE_URL` in your `.env` file.

---

### Option 2: Use Your Own PostgreSQL Database

Provide me with your PostgreSQL connection string in one of these formats:

#### Local PostgreSQL:
```
DATABASE_URL="postgresql://username:password@localhost:5432/parry_db"
```

#### Cloud Providers:

**Supabase:**
```
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.your-project-ref.supabase.co:5432/postgres"
```

**Neon:**
```
DATABASE_URL="postgresql://username:password@ep-your-project.region.aws.neon.tech/neondb"
```

**Railway:**
```
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@containers-your-project.railway.app:5432/railway"
```

**Vercel Postgres:**
```
DATABASE_URL="postgres://[user]:[password]@[host]/[database]?sslmode=require"
```

---

## What I've Already Set Up

✅ **Installed dependencies:**
- Prisma ORM
- Prisma Client

✅ **Created database schema:**
- `Chat` model (id, title, createdAt, updatedAt)
- `Message` model (id, chatId, role, content, createdAt)

✅ **Created API routes:**
- `GET /api/chats` - Fetch all chats
- `POST /api/chats` - Create a new chat
- `DELETE /api/chats/[id]` - Delete a chat
- `PATCH /api/chats/[id]` - Update a chat
- `POST /api/messages` - Create a new message

✅ **Updated frontend** to use API routes with database persistence

---

## Next Steps (After You Provide Database URL)

Once you provide the database connection string, I'll:

1. Update your `.env` file with the `DATABASE_URL`
2. Run the database migration:
   ```bash
   npx prisma migrate dev --name init
   ```
3. Test the connection and verify everything works

---

## Quick Start Options

### 🚀 Fastest: Use Prisma Dev
```bash
npx prisma dev
```
Then I'll run the migration automatically.

### 🔧 Custom Database
Just provide your `DATABASE_URL` and I'll handle the rest!
