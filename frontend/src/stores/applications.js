import { defineStore } from 'pinia';
import api from '../api/axios';

export const useApplicationsStore = defineStore('applications', {
  state: () => ({
    items: [],
    current: null,
    loading: false,
    error: null,
    pagination: { total: 0, page: 1, pages: 1, limit: 10 },
    filters: {
      search: '',
      career: '',
      status: '',
      jobSource: '',
      priority: '',
      jobType: '',
      dateFrom: '',
      dateTo: '',
      sort: 'newest',
    },
  }),

  actions: {
    async fetchAll(page = 1) {
      this.loading = true;
      this.error = null;
      try {
        const params = { ...this.filters, page, limit: this.pagination.limit };
        Object.keys(params).forEach((k) => {
          if (params[k] === '') delete params[k];
        });
        const { data } = await api.get('/applications', { params });
        this.items = data.data;
        this.pagination = data.pagination;
      } catch (err) {
        this.error = err.response?.data?.message || 'Failed to load applications';
      } finally {
        this.loading = false;
      }
    },

    // Fetch all applications without pagination (used by Kanban board)
    async fetchAllUnpaginated() {
      const { data } = await api.get('/applications', { params: { limit: 1000 } });
      return data.data;
    },

    async fetchOne(id) {
      this.loading = true;
      try {
        const { data } = await api.get(`/applications/${id}`);
        this.current = data.data;
        return data.data;
      } finally {
        this.loading = false;
      }
    },

    async create(payload) {
      const { data } = await api.post('/applications', payload);
      return data.data;
    },

    async update(id, payload) {
      const { data } = await api.put(`/applications/${id}`, payload);
      const idx = this.items.findIndex((a) => a._id === id);
      if (idx !== -1) this.items[idx] = data.data;
      return data.data;
    },

    async updateStatus(id, status) {
      const { data } = await api.patch(`/applications/${id}/status`, { status });
      const idx = this.items.findIndex((a) => a._id === id);
      if (idx !== -1) this.items[idx] = data.data;
      return data.data;
    },

    async remove(id) {
      await api.delete(`/applications/${id}`);
      this.items = this.items.filter((a) => a._id !== id);
    },

    async uploadFile(id, fileType, file, versionName) {
      const formData = new FormData();
      formData.append('file', file);
      if (versionName) formData.append('versionName', versionName);
      const { data } = await api.post(`/applications/${id}/upload/${fileType}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.data;
    },

    async exportCSV() {
      const response = await api.get('/applications/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'applications.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    },

    async importRows(rows) {
      const { data } = await api.post('/applications/import', { rows });
      return data.data;
    },

    setFilter(key, value) {
      this.filters[key] = value;
    },

    resetFilters() {
      this.filters = {
        search: '',
        career: '',
        status: '',
        jobSource: '',
        priority: '',
        jobType: '',
        dateFrom: '',
        dateTo: '',
        sort: 'newest',
      };
    },
  },
});
