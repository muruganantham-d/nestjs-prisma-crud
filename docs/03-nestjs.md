# 03 - NestJS Backend

## Request flow

Controller -> Service -> Prisma -> PostgreSQL

## `backend/src/main.ts`

```ts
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
await app.listen(port);
```

- `setGlobalPrefix('api')` makes routes start with `/api`.
- `enableCors(...)` allows the React app to call the backend.
- `ValidationPipe` enables DTO validation.
- `whitelist` removes unknown properties.
- `forbidNonWhitelisted` rejects extra properties.
- `transform` creates DTO instances so `@Transform(...)` works.
- `app.listen(...)` starts the server.

## `backend/src/app.module.ts`

- `@Module(...)` is the root Nest module.
- `imports: [SmilesModule]` loads the Smile feature.

## `backend/src/prisma/prisma.module.ts`

- This module exists to share `PrismaService`.
- It provides and exports the Prisma database service.

## `backend/src/prisma/prisma.service.ts`

```ts
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
```

- `extends PrismaClient` gives the service all Prisma query methods.
- `OnModuleInit` calls `$connect()` on startup.
- `OnModuleDestroy` calls `$disconnect()` on shutdown.

## `backend/src/smiles/smiles.module.ts`

- Registers the Smile controller and service.
- Imports `PrismaModule` so Nest can inject `PrismaService`.

## `backend/src/smiles/smiles.controller.ts`

- `@Controller('smiles')` creates the `/api/smiles` base route.
- `@Get`, `@Post`, `@Patch`, `@Delete` map HTTP methods to handlers.
- `@Body()` reads JSON body data.
- `@Param('id', ParseIntPipe)` reads `id` and converts it to a number.
- Validation happens because the handler uses DTO classes and `ValidationPipe` is global.

## `backend/src/smiles/smiles.service.ts`

- This file holds business logic instead of putting DB code in the controller.
- It uses:
  - `prisma.smile.findMany`
  - `prisma.smile.findUnique`
  - `prisma.smile.create`
  - `prisma.smile.update`
  - `prisma.smile.delete`
- `NotFoundException` returns a clean `404` if a Smile does not exist.

## DTO files

### `backend/src/smiles/dto/create-smile.dto.ts`

- DTO means Data Transfer Object.
- `@Transform(...)` trims spaces.
- `@IsString()` requires a string.
- `@MinLength(1)` blocks empty text.

### `backend/src/smiles/dto/update-smile.dto.ts`

- Uses the same validation rules as create.
- `@IsOptional()` is not used in this project, so update still requires `text`.

## `backend/.env`

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/smile_crud?schema=public"
```

- This must match the Docker Postgres credentials and port.
- `localhost:5432` works because the backend runs on the host machine.

## `backend/package.json` scripts

- `build` compiles TypeScript.
- `start` runs the compiled app.
- `start:dev` and `dev` run Nest in watch mode.
- `prisma:migrate`, `prisma:generate`, and `prisma:studio` wrap common Prisma commands.
