import { defineStore } from 'pinia';
import api from '../api/axios';

export const useDashboardStore = defineStore('dashboard', {
  state: () => ({
    summary: null,
    statistics: null,
    goals: null,
    loading: false,
  }),

  actions: {
    async fetchSummary() {
      this.loading = true;
      try {
        const { data } = await api.get('/dashboard/summary');
        this.summary = data.data;
      } finally {
        this.loading = false;
      }
    },
    async fetchStatistics() {
      const { data } = await api.get('/dashboard/statistics');
      this.statistics = data.data;
    },
    async fetchGoals() {
      const { data } = await api.get('/dashboard/goals');
      this.goals = data.data;
    },
  },
});
