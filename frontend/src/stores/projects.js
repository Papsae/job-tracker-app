import { defineStore } from 'pinia';
import api from '../api/axios';

export const useProjectsStore = defineStore('projects', {
  state: () => ({
    items: [],
    loading: false,
    error: null,
  }),

  actions: {
    async fetchAll() {
      this.loading = true;
      try {
        const { data } = await api.get('/projects');
        this.items = data.data;
      } catch (err) {
        this.error = err.response?.data?.message || 'Failed to load projects';
      } finally {
        this.loading = false;
      }
    },
    async create(payload) {
      const { data } = await api.post('/projects', payload);
      this.items.unshift(data.data);
      return data.data;
    },
    async update(id, payload) {
      const { data } = await api.put(`/projects/${id}`, payload);
      const idx = this.items.findIndex((p) => p._id === id);
      if (idx !== -1) this.items[idx] = data.data;
      return data.data;
    },
    async remove(id) {
      await api.delete(`/projects/${id}`);
      this.items = this.items.filter((p) => p._id !== id);
    },
  },
});
