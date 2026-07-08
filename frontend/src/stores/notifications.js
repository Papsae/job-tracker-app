import { defineStore } from 'pinia';
import api from '../api/axios';

export const useNotificationsStore = defineStore('notifications', {
  state: () => ({
    items: [],
    loading: false,
  }),

  getters: {
    unreadCount: (state) => state.items.filter((n) => !n.isRead).length,
  },

  actions: {
    async fetchAll() {
      this.loading = true;
      try {
        const { data } = await api.get('/notifications');
        this.items = data.data;
      } finally {
        this.loading = false;
      }
    },
    async sync() {
      await api.post('/notifications/sync');
      await this.fetchAll();
    },
    async markAsRead(id) {
      await api.patch(`/notifications/${id}/read`);
      const item = this.items.find((n) => n._id === id);
      if (item) item.isRead = true;
    },
    async remove(id) {
      await api.delete(`/notifications/${id}`);
      this.items = this.items.filter((n) => n._id !== id);
    },
  },
});
