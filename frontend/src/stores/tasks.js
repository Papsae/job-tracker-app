import { defineStore } from 'pinia';
import api from '../api/axios';

export const useTasksStore = defineStore('tasks', {
  state: () => ({
    items: [],
    loading: false,
    error: null,
  }),

  getters: {
    pending: (state) => state.items.filter((t) => t.status === 'Pending'),
    completed: (state) => state.items.filter((t) => t.status === 'Completed'),
  },

  actions: {
    async fetchAll(status = '') {
      this.loading = true;
      try {
        const params = status ? { status } : {};
        const { data } = await api.get('/tasks', { params });
        this.items = data.data;
      } catch (err) {
        this.error = err.response?.data?.message || 'Failed to load tasks';
      } finally {
        this.loading = false;
      }
    },
    async create(payload) {
      const { data } = await api.post('/tasks', payload);
      this.items.unshift(data.data);
      return data.data;
    },
    async update(id, payload) {
      const { data } = await api.put(`/tasks/${id}`, payload);
      const idx = this.items.findIndex((t) => t._id === id);
      if (idx !== -1) this.items[idx] = data.data;
      return data.data;
    },
    async toggleStatus(task) {
      const newStatus = task.status === 'Pending' ? 'Completed' : 'Pending';
      return this.update(task._id, { status: newStatus });
    },
    async remove(id) {
      await api.delete(`/tasks/${id}`);
      this.items = this.items.filter((t) => t._id !== id);
    },
  },
});
