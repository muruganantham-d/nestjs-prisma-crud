# 05 - End-to-End Flow

## Create

1. The user types text in the React input.
2. React stores it in state.
3. The user clicks Create.
4. React calls `smileApi.create(text)`.
5. Axios sends `POST /api/smiles`.
6. NestJS controller receives the request.
7. `CreateSmileDto` validates the body.
8. The service calls `prisma.smile.create(...)`.
9. Prisma inserts the row into PostgreSQL.
10. The created row returns to React.
11. React adds it to the list and re-renders.

## Update

1. The user clicks Edit.
2. React loads one Smile with `GET /api/smiles/:id`.
3. The input is filled with the current text.
4. The user changes the text and clicks Save.
5. React sends `PATCH /api/smiles/:id`.
6. `UpdateSmileDto` validates the body.
7. The service checks that the row exists.
8. Prisma updates the row.
9. React replaces that one item in local state.
10. The UI re-renders with the new value.

## Delete

1. The user clicks Delete.
2. React sends `DELETE /api/smiles/:id`.
3. The service checks that the row exists.
4. Prisma deletes the row.
5. React removes the item from local state.
6. The UI re-renders and the item disappears.

## Common beginner mistakes

| Problem | Fix |
| --- | --- |
| `Smile` table does not exist | Run `npx prisma migrate dev --name init` in `backend`. |
| Wrong `DATABASE_URL` | Make sure `backend/.env` matches the credentials in `docker-compose.yml`. |
| CORS error in browser | Keep the frontend on `http://localhost:5173` or update `enableCors(...)` in `backend/src/main.ts`. |
| 404 from frontend requests | Make sure the frontend base URL includes `/api`. |
