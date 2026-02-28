import axios from 'axios';
import type { Smile } from './types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const smileApi = {
  async list() {
    const response = await api.get<Smile[]>('/smiles');
    return response.data;
  },

  async get(id: number) {
    const response = await api.get<Smile>(`/smiles/${id}`);
    return response.data;
  },

  async create(text: string) {
    const response = await api.post<Smile>('/smiles', { text });
    return response.data;
  },

  async update(id: number, text: string) {
    const response = await api.patch<Smile>(`/smiles/${id}`, { text });
    return response.data;
  },

  async remove(id: number) {
    const response = await api.delete<Smile>(`/smiles/${id}`);
    return response.data;
  },
};

