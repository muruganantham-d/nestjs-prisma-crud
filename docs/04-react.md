# 04 - React Frontend

## `frontend/src/main.tsx`

```tsx
ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

- Creates the React root.
- Mounts the app into the `root` element from `index.html`.
- Renders the main `App` component.

## `frontend/src/App.tsx`

This file handles the UI flow: input, list, edit, and delete.

### State

- `useState` stores:
  - the Smile list
  - the current input value
  - the current editing row
  - loading and submitting flags
  - error messages

### Initial load

```tsx
useEffect(() => {
  void loadSmiles();
}, []);
```

- `useEffect(..., [])` runs once after the first render.
- It loads existing Smile rows from the backend.

### Controlled input

```tsx
<input value={text} onChange={(event) => setText(event.target.value)} />
```

- The input value comes from React state.
- Typing updates the same state.
- This is called the controlled input pattern.

### Submit flow

- If not editing, the app calls `smileApi.create(text)`.
- If editing, the app calls `smileApi.update(id, text)`.
- After success, local state is updated so the UI refreshes immediately.

### Loading and errors

- `isLoading` shows the first loading message.
- `isSubmitting` disables the form while saving.
- `loadingSmileId` and `deletingSmileId` affect only one row at a time.
- `errorMessage` shows readable errors in the UI.

## `frontend/src/api.ts`

```ts
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
});
```

- Creates one reusable Axios client.
- Reads the backend base URL from `VITE_API_URL`.
- Falls back to `http://localhost:4000/api` if the env value is missing.

API methods:

- `list()` -> `GET /api/smiles`
- `get(id)` -> `GET /api/smiles/:id`
- `create(text)` -> `POST /api/smiles`
- `update(id, text)` -> `PATCH /api/smiles/:id`
- `remove(id)` -> `DELETE /api/smiles/:id`

## `frontend/.env`

```env
VITE_API_URL=http://localhost:4000/api
```

- The `VITE_` prefix is required by Vite.
- This value becomes `import.meta.env.VITE_API_URL`.
- It must include `/api` because the Nest backend uses a global API prefix.

## `frontend/src/types.ts`

- Defines the `Smile` TypeScript interface.
- Keeps API responses strongly typed in the frontend.

## Common mistakes

- Wrong `VITE_API_URL` points to the wrong server.
- Missing `/api` causes 404 errors.
- If the backend is not running, all requests fail.
