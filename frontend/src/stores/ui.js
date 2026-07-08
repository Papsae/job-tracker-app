import { defineStore } from 'pinia';

export const useUiStore = defineStore('ui', {
  state: () => ({
    theme: 'light',
    sidebarOpen: false,
  }),

  actions: {
    initTheme() {
      const saved = localStorage.getItem('jobtracker_theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.theme = saved || (prefersDark ? 'dark' : 'light');
      this.applyTheme();
    },

    toggleTheme() {
      this.theme = this.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('jobtracker_theme', this.theme);
      this.applyTheme();
    },

    applyTheme() {
      const root = document.documentElement;
      if (this.theme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    },

    toggleSidebar() {
      this.sidebarOpen = !this.sidebarOpen;
    },

    closeSidebar() {
      this.sidebarOpen = false;
    },
  },
});
