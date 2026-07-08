import { defineStore } from 'pinia';
import api from '../api/axios';

export const useNotesStore = defineStore('notes', {
  state: () => ({
    items: [],
    loading: false,
    error: null,
  }),

  actions: {
    async fetchAll() {
      this.loading = true;
      try {
        const { data } = await api.get('/notes');
        this.items = data.data;
      } catch (err) {
        this.error = err.response?.data?.message || 'Failed to load notes';
      } finally {
        this.loading = false;
      }
    },
    async create(payload) {
      const { data } = await api.post('/notes', payload);
      this.items.unshift(data.data);
      return data.data;
    },
    async update(id, payload) {
      const { data } = await api.put(`/notes/${id}`, payload);
      const idx = this.items.findIndex((n) => n._id === id);
      if (idx !== -1) this.items[idx] = data.data;
      return data.data;
    },
    async remove(id) {
      await api.delete(`/notes/${id}`);
      this.items = this.items.filter((n) => n._id !== id);
    },
    async togglePin(note) {
      return this.update(note._id, { pinned: !note.pinned });
    },
  },
});
