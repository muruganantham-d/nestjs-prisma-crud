# Smile CRUD Documentation

This file explains the current project as it exists in this repository. It is beginner-friendly and follows the real file structure.

Important note: this repo uses `frontend/src/api.ts`, not `frontend/src/api/client.ts`. It is the same idea: a shared Axios client file.

## 0) Project Overview

### What this project does

This is a simple full-stack CRUD app for one entity: `Smile`.

- The user creates, reads, updates, and deletes Smile records.
- The only main user-entered field is `text`.
- The backend also stores `id`, `createdAt`, and `updatedAt` automatically.

### How the frontend talks to the backend

- The React app uses Axios from `frontend/src/api.ts`.
- Axios sends HTTP requests to `http://localhost:4000/api` by default.
- The frontend calls these routes:
  - `GET /api/smiles`
  - `GET /api/smiles/:id`
  - `POST /api/smiles`
  - `PATCH /api/smiles/:id`
  - `DELETE /api/smiles/:id`

### How the backend talks to the DB

- NestJS receives the HTTP request.
- The controller sends data to the service.
- The service uses `PrismaService`.
- Prisma uses `DATABASE_URL` to connect to PostgreSQL.
- PostgreSQL stores the final data.

---

## 1) Docker (Topic 1)

### File: `docker-compose.yml`

Short snippet:

```yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: smile-crud-postgres
    restart: unless-stopped
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: smile_crud
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### Line-by-line meaning

- `services:`
  Starts the list of containers for Docker Compose.
  We need it because every runnable container must be defined under `services`.
  Common mistake: wrong indentation here breaks the YAML file.

- `postgres:`
  This is the service name.
  We need it because this project uses one PostgreSQL container.
  If you rename it, the service name changes for future Docker networking.

- `image: postgres:16-alpine`
  Uses the official PostgreSQL image, version 16, on Alpine Linux.
  We need it because it gives us a ready-to-run PostgreSQL server.
  If the image tag is wrong, Docker cannot pull or start the container.

- `container_name: smile-crud-postgres`
  Gives the container a fixed readable name.
  We need it for easier identification in Docker commands.
  If another container already uses this name, Docker shows a conflict.

- `restart: unless-stopped`
  Tells Docker to restart the DB after crashes or machine restarts, unless you manually stop it.
  We need it so the database is more reliable during development.
  If you remove it, you may need to restart the DB more often yourself.

- `ports:`
  Starts the port mapping block.
  We need it because the backend runs on the host machine and must reach the container.
  If this block is missing, `localhost:5432` will not reach PostgreSQL from your machine.

- `- "5432:5432"`
  Maps `host_port:container_port`.
  Left side `5432` is your machine's port. Right side `5432` is PostgreSQL inside the container.
  We need it so `backend/.env` can connect to `localhost:5432`.
  Common mistake: if you change it to `5433:5432`, then `DATABASE_URL` must also use port `5433`.

- `environment:`
  Starts the environment variable block for the container.
  We need it because the official Postgres image reads these values during setup.

- `POSTGRES_USER: postgres`
  Sets the database username.
  Prisma must use the same username in `DATABASE_URL`.
  If you change it and forget to update `.env`, login will fail.

- `POSTGRES_PASSWORD: postgres`
  Sets the database password.
  PostgreSQL uses it for authentication.
  If it does not match `.env`, the backend cannot connect.

- `POSTGRES_DB: smile_crud`
  Sets the database name to create.
  Prisma must connect to this same database.
  If the names do not match, Prisma connects to the wrong database or fails.

- `volumes:`
  Starts the storage mount block.
  We need it so database files are stored outside the container itself.
  If you remove it, data is usually lost when the container is removed.

- `- postgres_data:/var/lib/postgresql/data`
  Mounts the named volume `postgres_data` to PostgreSQL's real data folder.
  We need it because PostgreSQL stores its files in `/var/lib/postgresql/data`.
  Common mistake: changing the container path to the wrong location can break persistence or startup.

- `volumes:`
  This bottom-level block defines named Docker volumes for the whole file.
  We need it because `postgres_data` must be declared here.
  If it is missing, Compose can fail because the named volume is undefined.

- `postgres_data:`
  Creates the named volume.
  We need it to keep database data between container restarts and recreations.
  If you delete this volume, your Smile data is deleted too.

### Ports mapping explanation

- `5432:5432` means your host machine talks to PostgreSQL on `localhost:5432`.
- This works because the backend runs on the host machine, not inside Docker.
- If you change the host port, update `DATABASE_URL` too.

### Volumes explanation

- A Docker volume is persistent storage managed by Docker.
- Containers can be recreated, but the volume keeps the database files.
- That is why your data can survive container recreation.

### Environment variables explanation

- `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB` are read by the Postgres image on first setup.
- These values create the login and the initial database.
- They must match the backend connection string.

### How to check container status

Use:

```bash
docker compose ps
```

This shows:

- container name
- current state (`running`, `exited`, and so on)
- port mapping

If the Postgres container is not running, Prisma and NestJS cannot connect to the database.

---

## 2) Prisma (Topic 2)

### File: `backend/prisma/schema.prisma`

Short snippet:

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

### Line-by-line meaning

- `generator client {`
  Starts the Prisma client generator block.
  We need it because Prisma can generate TypeScript/JavaScript code for database access.

- `provider = "prisma-client-js"`
  Tells Prisma to generate the JavaScript client.
  We need it because NestJS uses `PrismaClient` in code.
  If this is removed, `npx prisma generate` will not create the client you use in `PrismaService`.

- `datasource db {`
  Starts the database connection block.
  We need it because Prisma must know what database it should connect to.

- `provider = "postgresql"`
  Tells Prisma the database engine is PostgreSQL.
  We need it because Prisma generates database-specific SQL and behavior.
  If you change it, the current Docker Postgres setup no longer matches.

- `url = env("DATABASE_URL")`
  Reads the connection string from the environment.
  We need it so credentials stay outside the schema file.
  If `DATABASE_URL` is missing or wrong, Prisma cannot connect.

- `model Smile {`
  Starts the `Smile` model definition.
  This model becomes the `Smile` table in PostgreSQL.

- `id Int @id @default(autoincrement())`
  `Int` means number.
  `@id` marks it as the primary key.
  `@default(autoincrement())` auto-creates the next ID.
  We need this so every row has a unique ID without manual input.

- `text String`
  This is the one main user field.
  `String` means text data.

- `createdAt DateTime @default(now())`
  `DateTime` stores date and time.
  `@default(now())` saves the current time when the row is created.

- `updatedAt DateTime @updatedAt`
  `DateTime` again stores date and time.
  `@updatedAt` auto-updates this field every time the row changes.

### Important Prisma keywords

- `@id`
  Marks the primary key.

- `@default(...)`
  Sets a default value when you do not send one.

- `autoincrement()`
  Automatically creates increasing numeric IDs.

- `@updatedAt`
  Automatically updates the field on every update.

- `DateTime`
  Prisma type for date and time values.

### Migration system: `backend/prisma/migrations/*`

This folder stores Prisma migration history.

What it contains in this project:

- `backend/prisma/migrations/20260228115705_init/migration.sql`
  The SQL that creates the `Smile` table.

- `backend/prisma/migrations/migration_lock.toml`
  Metadata for the migration system, including the locked provider.

Short SQL snippet:

```sql
CREATE TABLE "Smile" (
    "id" SERIAL NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Smile_pkey" PRIMARY KEY ("id")
);
```

Why this folder exists:

- It keeps a history of schema changes.
- It makes setup repeatable for other developers.
- It is safer than changing the DB manually without a record.

### Prisma commands

#### `npx prisma generate`

- Reads `schema.prisma`.
- Generates the Prisma client used by `PrismaService`.
- Use it after schema changes or first install.

#### `npx prisma migrate dev --name init`

- Creates a migration folder.
- Applies the change to your local database.
- Regenerates the Prisma client.
- Use it during normal development when schema changes should be tracked.

#### `npx prisma db push`

- Pushes the current schema directly to the database.
- Does not create a migration history folder.
- Use it for quick experiments, not for normal tracked schema history.

#### `npx prisma studio`

- Opens a browser UI for your database.
- Lets you inspect and edit rows visually.
- Use it to check whether Smile rows were created or updated correctly.

### Which command should you use?

- Use `npx prisma migrate dev --name ...` for normal development changes.
- Use `npx prisma generate` when the client needs regeneration.
- Use `npx prisma db push` for quick local sync without migration history.
- Use `npx prisma studio` to inspect data, not to change schema.

### Common beginner mistake: table does not exist

Typical error:

- `The table public.Smile does not exist`
- Or another message that says the table/relation is missing

Why it happens:

- PostgreSQL is running, but the schema was never applied.

Fix:

1. Check the DB container with `docker compose ps`.
2. In `backend`, run `npx prisma migrate dev --name init`.
3. If you only need quick local sync, run `npx prisma db push`.

---

## 3) Backend NestJS (Topic 3)

### Backend request flow

1. The browser sends an HTTP request.
2. The controller receives it.
3. DTO validation checks the body.
4. The controller calls the service.
5. The service calls Prisma.
6. Prisma talks to PostgreSQL.
7. The response comes back in reverse order.

### Backend folder map

- `backend/src/`
  Main NestJS source folder.

- `backend/src/prisma/`
  Shared database connection code.

- `backend/src/smiles/`
  Smile feature code: routes, logic, and DTOs.

- `backend/src/smiles/dto/`
  Request validation classes for create and update.

### File: `backend/src/main.ts`

Short snippet:

```ts
import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.enableCors({ origin: 'http://localhost:5173' });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
}
```

Line-by-line meaning:

- `import 'dotenv/config';`
  Loads `.env` values before Nest starts.

- `NestFactory.create(AppModule)`
  Creates the Nest app from the root module.

- `app.setGlobalPrefix('api')`
  Adds `/api` before every route.
  Example: `@Controller('smiles')` becomes `/api/smiles`.
  Common mistake: forgetting `/api` in the frontend causes 404 errors.

- `app.enableCors({ origin: 'http://localhost:5173' })`
  Allows the React app to call the backend from the browser.
  We need it because frontend and backend use different ports.
  If Vite runs on another port, update this origin.

- `app.useGlobalPipes(new ValidationPipe(...))`
  Enables DTO validation for the whole app.

- `whitelist: true`
  Removes properties not defined in the DTO.

- `forbidNonWhitelisted: true`
  Throws an error if extra properties are sent.

- `transform: true`
  Converts plain request data into DTO class instances so decorators like `@Transform(...)` work.

- `const port = Number(process.env.PORT ?? 4000)`
  Uses `PORT` if present; otherwise uses `4000`.

- `await app.listen(port)`
  Starts the HTTP server.

### File: `backend/src/app.module.ts`

Short snippet:

```ts
import { Module } from '@nestjs/common';
import { SmilesModule } from './smiles/smiles.module';

@Module({
  imports: [SmilesModule],
})
export class AppModule {}
```

Explanation:

- `@Module(...)` is the NestJS module decorator.
- A module groups related parts of the app.
- `imports: [SmilesModule]` loads the Smile feature.
- `AppModule` is the root module used by `NestFactory.create(...)`.

### File: `backend/src/prisma/prisma.module.ts`

Short snippet:

```ts
import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

Explanation:

- This module exists so Prisma can be shared cleanly across feature modules.
- `providers: [PrismaService]` tells Nest how to create the service.
- `exports: [PrismaService]` lets other modules inject it.

### File: `backend/src/prisma/prisma.service.ts`

Short snippet:

```ts
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

Explanation:

- `PrismaClient` is the generated Prisma class.
- `extends PrismaClient` means this service inherits query methods like `prisma.smile.findMany()`.
- `@Injectable()` makes the class available to Nest dependency injection.
- `OnModuleInit` lets Nest call `onModuleInit()` when the module starts.
- `OnModuleDestroy` lets Nest call `onModuleDestroy()` when the app shuts down.
- `$connect()` opens the database connection.
- `$disconnect()` closes it cleanly.

### File: `backend/src/smiles/smiles.module.ts`

Short snippet:

```ts
import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { SmilesController } from './smiles.controller';
import { SmilesService } from './smiles.service';

@Module({
  imports: [PrismaModule],
  controllers: [SmilesController],
  providers: [SmilesService],
})
export class SmilesModule {}
```

Explanation:

- This is the Smile feature module.
- `imports: [PrismaModule]` gives access to `PrismaService`.
- `controllers: [SmilesController]` registers the routes.
- `providers: [SmilesService]` registers the business logic class.

Dependency injection idea:

- Nest creates `SmilesService`.
- `SmilesService` needs `PrismaService`.
- Because `PrismaModule` exports it, Nest injects it automatically.

### File: `backend/src/smiles/smiles.controller.ts`

Short snippet:

```ts
@Controller('smiles')
export class SmilesController {
  constructor(private readonly smilesService: SmilesService) {}

  @Post()
  create(@Body() createSmileDto: CreateSmileDto) {
    return this.smilesService.create(createSmileDto);
  }

  @Get()
  findAll() {
    return this.smilesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.smilesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateSmileDto: UpdateSmileDto) {
    return this.smilesService.update(id, updateSmileDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.smilesService.remove(id);
  }
}
```

Key NestJS concepts used:

- `@Controller('smiles')`
  Sets the base route to `/smiles`.
  Because of the global prefix, the real base path is `/api/smiles`.

- `@Post()`
  Maps `POST /api/smiles`.

- `@Get()`
  Maps `GET /api/smiles`.

- `@Get(':id')`
  Maps `GET /api/smiles/:id`.

- `@Patch(':id')`
  Maps `PATCH /api/smiles/:id`.

- `@Delete(':id')`
  Maps `DELETE /api/smiles/:id`.

- `@Body()`
  Reads JSON body data and passes it into a DTO object.

- `@Param('id', ParseIntPipe)`
  Reads the route parameter and converts it from string to number.
  If the value is not a number, Nest returns a validation error.

How validation happens:

- The route body is typed as `CreateSmileDto` or `UpdateSmileDto`.
- The global `ValidationPipe` runs automatically.
- DTO decorators validate the request before the service method runs.
- If validation fails, Nest returns `400 Bad Request`.

### File: `backend/src/smiles/smiles.service.ts`

Short snippet:

```ts
import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class SmilesService {
  constructor(private readonly prisma: PrismaService) {}

  create(createSmileDto: CreateSmileDto) {
    return this.prisma.smile.create({ data: { text: createSmileDto.text } });
  }

  findAll() {
    return this.prisma.smile.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async update(id: number, updateSmileDto: UpdateSmileDto) {
    await this.findOne(id);
    return this.prisma.smile.update({ where: { id }, data: { text: updateSmileDto.text } });
  }
}
```

Why the service layer exists:

- It keeps controllers small.
- It holds business logic in one place.
- It is cleaner than writing database code directly in controllers.

Prisma methods used:

- `prisma.smile.findMany(...)`
  Gets all Smile rows.

- `prisma.smile.create(...)`
  Creates a new row.

- `prisma.smile.findUnique(...)`
  Gets one row by ID.

- `prisma.smile.update(...)`
  Updates one row by ID.

- `prisma.smile.delete(...)`
  Deletes one row by ID.

Why `NotFoundException` is used:

- `findOne()` throws a clear `404 Not Found` when a row does not exist.
- `update()` and `remove()` call `findOne()` first for that reason.
- This is cleaner than returning a raw database error.

### File: `backend/src/smiles/dto/create-smile.dto.ts`

Short snippet:

```ts
import { Transform } from 'class-transformer';
import { IsString, MinLength } from 'class-validator';

export class CreateSmileDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  text!: string;
}
```

Explanation:

- DTO means Data Transfer Object.
- A DTO defines the request shape and validation rules.
- `@Transform(...)` trims spaces from the incoming text.
- `@IsString()` requires a string value.
- `@MinLength(1)` blocks empty strings after trimming.

### File: `backend/src/smiles/dto/update-smile.dto.ts`

Short snippet:

```ts
import { Transform } from 'class-transformer';
import { IsString, MinLength } from 'class-validator';

export class UpdateSmileDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  text!: string;
}
```

Explanation:

- This update DTO has the same rules as the create DTO.
- That means `PATCH /api/smiles/:id` still requires `text`.

About `@IsOptional`:

- `@IsOptional()` is not used in this project.
- If it were used, the field could be missing during update.
- Beginners often add it for partial updates, but this project keeps update strict.

### File: `backend/.env`

Short snippet:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/smile_crud?schema=public"
```

Explanation:

- `postgresql://` is the database protocol.
- `postgres:postgres` is `username:password`.
- `localhost:5432` is `host:port`.
- `smile_crud` is the database name.
- `schema=public` tells Prisma to use the default Postgres schema.

Why this connects to Docker Postgres:

- Docker exposes the database on host port `5432`.
- The backend runs on the host machine.
- So `localhost:5432` correctly points to the Docker container.

Common mistake:

- If any part of this URL does not match `docker-compose.yml`, the backend cannot connect.

### File: `backend/package.json` scripts

Short snippet:

```json
"scripts": {
  "build": "nest build",
  "start": "node dist/main",
  "start:dev": "nest start --watch",
  "dev": "nest start --watch",
  "prisma:migrate": "prisma migrate dev",
  "prisma:generate": "prisma generate",
  "prisma:studio": "prisma studio"
}
```

Why these scripts exist:

- `build` compiles TypeScript to `dist`.
- `start` runs the compiled app.
- `start:dev` runs Nest in watch mode.
- `dev` is a shorter alias for `start:dev`.
- `prisma:migrate` runs development migrations.
- `prisma:generate` regenerates the Prisma client.
- `prisma:studio` opens Prisma Studio.

---

## 4) Frontend React (Topic 4)

### File: `frontend/src/main.tsx`

Short snippet:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

Explanation:

- `ReactDOM.createRoot(...)` creates the React root.
- `document.getElementById('root')` finds the HTML mount point.
- `<React.StrictMode>` adds extra development checks.
- `<App />` renders the main UI component.

### File: `frontend/src/App.tsx`

This file contains the main UI and most frontend logic.

Short snippet: state setup

```tsx
const [smiles, setSmiles] = useState<Smile[]>([]);
const [text, setText] = useState('');
const [editingId, setEditingId] = useState<number | null>(null);
const [isLoading, setIsLoading] = useState(true);
const [isSubmitting, setIsSubmitting] = useState(false);
const [loadingSmileId, setLoadingSmileId] = useState<number | null>(null);
const [deletingSmileId, setDeletingSmileId] = useState<number | null>(null);
const [errorMessage, setErrorMessage] = useState('');
```

How `useState` is used:

- `smiles` stores the list loaded from the backend.
- `text` stores the current input value.
- `editingId` tells the UI whether it is editing or creating.
- `isLoading` controls the first-page loading message.
- `isSubmitting` disables the form during create or update.
- `loadingSmileId` shows loading only for the selected edit row.
- `deletingSmileId` shows deleting only for the selected delete row.
- `errorMessage` stores a readable error message for the UI.

Short snippet: initial fetch

```tsx
useEffect(() => {
  void loadSmiles();
}, []);
```

How `useEffect` is used:

- `useEffect(..., [])` runs once after the first render.
- It calls `loadSmiles()` to fetch the list from the backend.
- This is why saved records appear automatically when the page opens.

Short snippet: controlled input

```tsx
<input
  value={text}
  onChange={(event) => setText(event.target.value)}
/>
```

Controlled input pattern:

- The input value comes from React state.
- Every keystroke updates the same state.
- React becomes the single source of truth for the input.
- This makes validation, reset, and edit-mode prefill easy.

Short snippet: submit flow

```tsx
const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  const trimmedText = text.trim();

  if (!trimmedText) {
    setErrorMessage('Text is required.');
    return;
  }

  if (isEditing && editingId !== null) {
    const updatedSmile = await smileApi.update(editingId, trimmedText);
    setSmiles((currentSmiles) =>
      currentSmiles.map((smile) =>
        smile.id === updatedSmile.id ? updatedSmile : smile,
      ),
    );
  } else {
    const createdSmile = await smileApi.create(trimmedText);
    setSmiles((currentSmiles) => [createdSmile, ...currentSmiles]);
  }
};
```

UI flow:

- Stops the browser's default form submit.
- Trims the text before sending.
- Blocks empty input on the frontend.
- Calls create when not editing.
- Calls update when editing.
- Updates React state so the UI changes immediately.

Short snippet: edit and delete

```tsx
const smile = await smileApi.get(id);
setEditingId(smile.id);
setText(smile.text);

await smileApi.remove(id);
setSmiles((currentSmiles) =>
  currentSmiles.filter((smile) => smile.id !== id),
);
```

Explanation:

- Edit loads one Smile, then fills the form with that text.
- Delete removes the row on the backend, then removes it from local state.

Loading and error states:

- `isLoading` shows `Loading smiles...`.
- `isSubmitting` disables submit buttons.
- `loadingSmileId` changes only the clicked Edit button to `Loading...`.
- `deletingSmileId` changes only the clicked Delete button to `Deleting...`.
- `errorMessage` shows backend or validation errors in the page.

### File: `frontend/src/api.ts`

This is the actual Axios client file in this repository.

Short snippet:

```ts
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});
```

Explanation:

- `axios.create(...)` creates one reusable Axios instance.
- `baseURL` uses `VITE_API_URL` first, then falls back to `http://localhost:4000/api`.
- This keeps the backend URL in one place.
- The JSON header tells Axios to send JSON requests by default.

Short snippet: API calls

```ts
api.get<Smile[]>('/smiles');
api.get<Smile>(`/smiles/${id}`);
api.post<Smile>('/smiles', { text });
api.patch<Smile>(`/smiles/${id}`, { text });
api.delete<Smile>(`/smiles/${id}`);
```

What each call does:

- `list()` calls `GET /api/smiles`
- `get(id)` calls `GET /api/smiles/:id`
- `create(text)` calls `POST /api/smiles`
- `update(id, text)` calls `PATCH /api/smiles/:id`
- `remove(id)` calls `DELETE /api/smiles/:id`

### File: `frontend/.env`

Short snippet:

```env
VITE_API_URL=http://localhost:4000/api
```

Explanation:

- The `VITE_` prefix is required by Vite.
- This value becomes `import.meta.env.VITE_API_URL` in frontend code.
- It must match the backend URL, including `/api`.

### File: `frontend/src/types.ts`

Short snippet:

```ts
export interface Smile {
  id: number;
  text: string;
  createdAt: string;
  updatedAt: string;
}
```

Explanation:

- This describes the Smile data shape returned by the backend.
- The frontend uses it for TypeScript safety.
- Dates arrive as JSON strings, so the type is `string` here.

### Common frontend beginner mistakes

- Wrong `VITE_API_URL` can send requests to the wrong server.
- Missing `/api` causes 404 errors.
- A stopped backend on port `4000` makes every request fail.

---

## 5) End-to-End Flow (Topic 5)

### Create flow example

Example: the user types `Hello` and clicks Create.

1. React stores `Hello` in the `text` state.
2. `handleSubmit()` runs.
3. React calls `smileApi.create('Hello')`.
4. Axios sends `POST http://localhost:4000/api/smiles` with:

```json
{ "text": "Hello" }
```

5. `SmilesController.create()` receives the request.
6. Nest converts the body into `CreateSmileDto`.
7. `ValidationPipe` runs:
   - `@Transform(...)` trims spaces
   - `@IsString()` checks the value type
   - `@MinLength(1)` blocks empty text
8. The controller calls `smilesService.create(createSmileDto)`.
9. The service calls:

```ts
this.prisma.smile.create({
  data: { text: createSmileDto.text },
});
```

10. Prisma sends SQL to PostgreSQL.
11. PostgreSQL inserts the row.
12. Prisma returns the new row.
13. Nest returns JSON to React.
14. React adds the new item to the top of the list.
15. The UI re-renders.

### Update flow example

Example: the user clicks Edit on Smile `#3`, changes the text, and saves.

1. React calls `smileApi.get(3)`.
2. Axios sends `GET /api/smiles/3`.
3. `SmilesController.findOne()` receives it.
4. `ParseIntPipe` converts `"3"` to `3`.
5. The controller calls `smilesService.findOne(3)`.
6. Prisma finds the row and returns it.
7. React sets `editingId` and fills the input with the existing text.
8. The user changes the text and submits.
9. React calls `smileApi.update(3, 'New text')`.
10. Axios sends `PATCH /api/smiles/3` with `{ "text": "New text" }`.
11. `UpdateSmileDto` validates the body.
12. `SmilesService.update(3, updateSmileDto)` runs.
13. The service first calls `findOne(3)` to confirm the row exists.
14. Then Prisma updates the row.
15. Nest returns the updated row.
16. React replaces that one item in state.
17. The UI re-renders with the new text.

### Delete flow example

Example: the user clicks Delete on Smile `#3`.

1. React calls `smileApi.remove(3)`.
2. Axios sends `DELETE /api/smiles/3`.
3. `SmilesController.remove()` receives it.
4. `ParseIntPipe` converts the route parameter to `3`.
5. The controller calls `smilesService.remove(3)`.
6. The service first calls `findOne(3)` to confirm the row exists.
7. Then Prisma deletes the row.
8. Nest returns the deleted row.
9. React removes the item from local state with `filter(...)`.
10. The UI re-renders and the item disappears.

### Common beginner mistakes and fixes

| Problem | Why it happens | How to fix it |
| --- | --- | --- |
| `Smile` table does not exist | PostgreSQL is running, but Prisma schema was never applied | Run `docker compose ps`, then run `npx prisma migrate dev --name init` in `backend`. |
| Database connection fails | `DATABASE_URL` does not match Docker credentials, host, port, or DB name | Compare `backend/.env` with `docker-compose.yml` and make sure they match exactly. |
| Browser CORS error | The frontend origin is not allowed by Nest | Keep the frontend on `http://localhost:5173` or update `app.enableCors({ origin: '...' })` in `backend/src/main.ts`. |
| Frontend gets 404 | The frontend URL forgot the `/api` prefix | Make sure `VITE_API_URL` is `http://localhost:4000/api`. |

### Quick mental model

- React handles UI and state.
- Axios sends HTTP requests.
- NestJS receives and validates requests.
- Services hold backend logic.
- Prisma talks to PostgreSQL.
- PostgreSQL stores the final records.
