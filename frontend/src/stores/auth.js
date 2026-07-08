import { defineStore } from 'pinia';
import api from '../api/axios';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: null,
    loading: false,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
  },

  actions: {
    initFromStorage() {
      const token = localStorage.getItem('jobtracker_token');
      const user = localStorage.getItem('jobtracker_user');
      if (token && user) {
        this.token = token;
        this.user = JSON.parse(user);
      }
    },

    persist() {
      localStorage.setItem('jobtracker_token', this.token);
      localStorage.setItem('jobtracker_user', JSON.stringify(this.user));
    },

    async register(payload) {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await api.post('/auth/register', payload);
        this.token = data.data.token;
        this.user = data.data;
        this.persist();
        return true;
      } catch (err) {
        this.error = err.response?.data?.message || 'Registration failed';
        return false;
      } finally {
        this.loading = false;
      }
    },

    async login(payload) {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await api.post('/auth/login', payload);
        this.token = data.data.token;
        this.user = data.data;
        this.persist();
        return true;
      } catch (err) {
        this.error = err.response?.data?.message || 'Login failed';
        return false;
      } finally {
        this.loading = false;
      }
    },

    async logout() {
      try {
        await api.post('/auth/logout');
      } catch {
        // ignore network errors on logout
      }
      this.token = null;
      this.user = null;
      localStorage.removeItem('jobtracker_token');
      localStorage.removeItem('jobtracker_user');
    },

    async fetchProfile() {
      const { data } = await api.get('/auth/me');
      this.user = { ...this.user, ...data.data };
      this.persist();
    },

    async updateProfile(payload) {
      const { data } = await api.put('/auth/me', payload);
      this.user = { ...this.user, ...data.data };
      this.persist();
    },
  },
});
