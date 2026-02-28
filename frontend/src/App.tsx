import axios from 'axios';
import { FormEvent, useEffect, useState } from 'react';
import { smileApi } from './api';
import type { Smile } from './types';

function getErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;

    if (Array.isArray(message)) {
      return message.join(', ');
    }

    if (typeof message === 'string') {
      return message;
    }
  }

  return fallback;
}

function App() {
  const [smiles, setSmiles] = useState<Smile[]>([]);
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingSmileId, setLoadingSmileId] = useState<number | null>(null);
  const [deletingSmileId, setDeletingSmileId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const isEditing = editingId !== null;

  const loadSmiles = async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const data = await smileApi.list();
      setSmiles(data);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Unable to load smiles right now.'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadSmiles();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedText = text.trim();

    if (!trimmedText) {
      setErrorMessage('Text is required.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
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

      setText('');
      setEditingId(null);
    } catch (error) {
      setErrorMessage(
        getErrorMessage(
          error,
          isEditing ? 'Unable to update the smile.' : 'Unable to create the smile.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartEdit = async (id: number) => {
    setLoadingSmileId(id);
    setErrorMessage('');

    try {
      const smile = await smileApi.get(id);
      setEditingId(smile.id);
      setText(smile.text);
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Unable to load that smile.'));
    } finally {
      setLoadingSmileId(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setText('');
    setErrorMessage('');
  };

  const handleDelete = async (id: number) => {
    setDeletingSmileId(id);
    setErrorMessage('');

    try {
      await smileApi.remove(id);
      setSmiles((currentSmiles) =>
        currentSmiles.filter((smile) => smile.id !== id),
      );

      if (editingId === id) {
        setEditingId(null);
        setText('');
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Unable to delete that smile.'));
    } finally {
      setDeletingSmileId(null);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="rounded-3xl border border-white/70 bg-white/90 p-6 shadow-soft backdrop-blur">
          <p className="text-xs font-extrabold uppercase tracking-[0.28em] text-teal-600">
            smile-crud-fullstack
          </p>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            One input, full CRUD
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
            A simple learning project that connects React, NestJS, Prisma, and
            PostgreSQL with one tiny model.
          </p>
        </header>

        <section className="rounded-3xl border border-white/70 bg-white/95 p-5 shadow-soft backdrop-blur sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {isEditing ? 'Edit smile' : 'Add a smile'}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Type one short message and submit it.
              </p>
            </div>
            <div className="rounded-2xl bg-amber-100 px-3 py-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
              {isEditing ? 'Updating' : 'Creating'}
            </div>
          </div>

          <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
            <label className="block text-sm font-semibold text-slate-700" htmlFor="smile-text">
              Smile text
            </label>
            <input
              id="smile-text"
              type="text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Type something positive"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-100"
              disabled={isSubmitting}
            />

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? isEditing
                    ? 'Saving...'
                    : 'Adding...'
                  : isEditing
                    ? 'Save smile'
                    : 'Add smile'}
              </button>

              {isEditing && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="inline-flex items-center justify-center rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  disabled={isSubmitting}
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="rounded-3xl border border-white/70 bg-white/95 p-5 shadow-soft backdrop-blur sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">Saved smiles</h2>
            <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-teal-700">
              {smiles.length} item{smiles.length === 1 ? '' : 's'}
            </span>
          </div>

          {errorMessage && (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {errorMessage}
            </div>
          )}

          {isLoading ? (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
              Loading smiles...
            </div>
          ) : smiles.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
              No smiles yet. Add your first one above.
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {smiles.map((smile) => (
                <li
                  key={smile.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                        Smile #{smile.id}
                      </p>
                      <p className="mt-2 break-words text-base font-semibold text-slate-900">
                        {smile.text}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void handleStartEdit(smile.id)}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                        disabled={loadingSmileId === smile.id || deletingSmileId === smile.id}
                      >
                        {loadingSmileId === smile.id ? 'Loading...' : 'Edit'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(smile.id)}
                        className="rounded-xl bg-rose-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:bg-rose-300"
                        disabled={deletingSmileId === smile.id || loadingSmileId === smile.id}
                      >
                        {deletingSmileId === smile.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
