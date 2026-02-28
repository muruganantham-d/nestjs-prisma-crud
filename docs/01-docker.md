# 01 - Docker

## File: `docker-compose.yml`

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

## What each block means

- `services:` starts the list of containers.
- `postgres:` is the database service name.
- `image: postgres:16-alpine` uses the official PostgreSQL image.
- `container_name` gives the container a readable fixed name.
- `restart: unless-stopped` helps the DB come back after crashes or restarts.
- `ports:` opens container ports to the host machine.
- `5432:5432` maps host port `5432` to Postgres port `5432` in the container.
- `environment:` sets initial Postgres configuration.
- `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` must match `backend/.env`.
- `volumes:` under the service mounts storage for the database files.
- `postgres_data:/var/lib/postgresql/data` keeps DB files persistent.
- The bottom `volumes:` block defines the named volume itself.

## Why it is needed

- PostgreSQL runs inside Docker instead of being installed directly on your machine.
- Port mapping lets the local NestJS backend connect through `localhost:5432`.
- The volume keeps your data even if the container is recreated.

## Common mistakes

- Wrong indentation breaks YAML parsing.
- Changing the host port means `DATABASE_URL` must also change.
- Removing the volume makes data disappear when the container is removed.
- Changing DB credentials here but not in `backend/.env` causes connection failures.

## Check container status

```bash
docker compose ps
```

Use this to confirm the Postgres container is running and port `5432` is exposed.
