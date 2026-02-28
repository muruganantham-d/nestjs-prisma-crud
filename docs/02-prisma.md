# 02 - Prisma

## File: `backend/prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Smile {
  id        Int      @id @default(autoincrement())
  text      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

## What each block means

- `generator client` tells Prisma to generate the JS/TS client.
- `provider = "prisma-client-js"` creates the Prisma client used in NestJS.
- `datasource db` defines the database connection.
- `provider = "postgresql"` says the database is PostgreSQL.
- `url = env("DATABASE_URL")` reads the connection string from `.env`.
- `model Smile` defines the table shape.
- `id Int @id @default(autoincrement())` creates the numeric primary key.
- `text String` stores the user-entered text.
- `createdAt DateTime @default(now())` saves the creation time automatically.
- `updatedAt DateTime @updatedAt` updates automatically whenever the row changes.

## Important keywords

- `@id` means primary key.
- `@default(...)` means Prisma uses a default value.
- `autoincrement()` makes IDs grow automatically.
- `@updatedAt` refreshes the field on update.
- `DateTime` stores date and time.

## Migrations

Files in `backend/prisma/migrations/*` store schema history.

- `migration.sql` contains the real SQL Prisma generated.
- `migration_lock.toml` stores migration metadata.

This project's first migration creates the `Smile` table.

## Commands

- `npx prisma generate`
  Generates the Prisma client after schema changes.

- `npx prisma migrate dev --name init`
  Creates a tracked migration, applies it, and regenerates the client.

- `npx prisma db push`
  Pushes schema changes directly without creating migration history.

- `npx prisma studio`
  Opens a browser UI to inspect rows.

## Common mistake

If the `Smile` table does not exist, PostgreSQL is up but the schema was not applied yet. Run `npx prisma migrate dev --name init` in `backend`.
