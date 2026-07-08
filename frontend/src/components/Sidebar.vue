<template>
  <!-- Mobile overlay -->
  <div
    v-if="ui.sidebarOpen"
    class="fixed inset-0 bg-black/40 z-30 md:hidden"
    @click="ui.closeSidebar"
  ></div>

  <aside
    class="fixed md:static z-40 h-full w-64 shrink-0 transform transition-transform duration-300 ease-in-out"
    :class="ui.sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'"
  >
    <div class="h-full m-3 md:my-4 md:ml-4 flex flex-col glass-card p-4">
      <div class="flex items-center gap-2 px-2 py-3 mb-4">
        <div class="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-secondary-300 font-bold text-lg">
          JT
        </div>
        <span class="font-bold text-lg text-primary dark:text-secondary-200">JobTracker</span>
      </div>

      <nav class="flex-1 space-y-1 overflow-y-auto">
        <RouterLink
          v-for="link in links"
          :key="link.name"
          :to="link.to"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
          :class="isActive(link.to)
            ? 'bg-primary text-white shadow-md'
            : 'text-primary-700 dark:text-surface/80 hover:bg-primary-50 dark:hover:bg-white/10'"
          @click="ui.closeSidebar"
        >
          <component :is="link.icon" class="w-5 h-5" />
          {{ link.label }}
        </RouterLink>
      </nav>

      <div class="pt-3 border-t border-primary-100 dark:border-white/10">
        <button
          class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-primary-700 dark:text-surface/80 hover:bg-primary-50 dark:hover:bg-white/10 transition-colors"
          @click="handleLogout"
        >
          <LogOut class="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router';
import {
  LayoutDashboard,
  Briefcase,
  Kanban,
  CalendarDays,
  CheckSquare,
  NotebookPen,
  FolderGit2,
  BarChart3,
  Bell,
  LogOut,
} from 'lucide-vue-next';
import { useUiStore } from '../stores/ui';
import { useAuthStore } from '../stores/auth';

const route = useRoute();
const router = useRouter();
const ui = useUiStore();
const auth = useAuthStore();

const links = [
  { name: 'Dashboard', to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { name: 'Applications', to: '/applications', label: 'Applications', icon: Briefcase },
  { name: 'Kanban', to: '/kanban', label: 'Kanban Board', icon: Kanban },
  { name: 'Calendar', to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { name: 'Tasks', to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { name: 'Notes', to: '/notes', label: 'Notes', icon: NotebookPen },
  { name: 'Portfolio', to: '/portfolio', label: 'Portfolio', icon: FolderGit2 },
  { name: 'Statistics', to: '/statistics', label: 'Statistics', icon: BarChart3 },
  { name: 'Notifications', to: '/notifications', label: 'Reminders', icon: Bell },
];

function isActive(path) {
  return path === '/' ? route.path === '/' : route.path.startsWith(path);
}

async function handleLogout() {
  await auth.logout();
  router.push('/login');
}
</script>
