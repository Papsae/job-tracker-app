<template>
  <header class="flex items-center justify-between px-4 md:px-6 py-4">
    <div class="flex items-center gap-3">
      <button class="md:hidden btn-ghost p-2" @click="ui.toggleSidebar">
        <Menu class="w-6 h-6" />
      </button>
      <h1 class="text-lg md:text-xl font-bold text-primary dark:text-secondary-200">
        {{ pageTitle }}
      </h1>
    </div>

    <div class="flex items-center gap-2 md:gap-3">
      <RouterLink to="/notifications" class="relative btn-ghost p-2">
        <Bell class="w-5 h-5" />
        <span
          v-if="notifications.unreadCount > 0"
          class="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center"
        >
          {{ notifications.unreadCount }}
        </span>
      </RouterLink>

      <button class="btn-ghost p-2" @click="ui.toggleTheme" :title="ui.theme === 'dark' ? 'Switch to light' : 'Switch to dark'">
        <Sun v-if="ui.theme === 'dark'" class="w-5 h-5" />
        <Moon v-else class="w-5 h-5" />
      </button>

      <RouterLink to="/settings" class="flex items-center gap-2 pl-2 border-l border-primary-200 dark:border-white/10">
        <div class="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-primary-900 font-semibold text-sm">
          {{ initials }}
        </div>
        <span class="hidden md:block text-sm font-medium text-primary-800 dark:text-surface">{{ auth.user?.name }}</span>
      </RouterLink>
    </div>
  </header>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { Menu, Bell, Sun, Moon } from 'lucide-vue-next';
import { useUiStore } from '../stores/ui';
import { useAuthStore } from '../stores/auth';
import { useNotificationsStore } from '../stores/notifications';

const route = useRoute();
const ui = useUiStore();
const auth = useAuthStore();
const notifications = useNotificationsStore();

const pageTitle = computed(() => route.name || '');
const initials = computed(() => {
  const name = auth.user?.name || '';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
});

onMounted(() => {
  notifications.fetchAll();
});
</script>
