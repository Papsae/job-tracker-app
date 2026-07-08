<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-primary-900 dark:text-white">Reminders</h2>
      <button class="btn-secondary text-sm" @click="handleSync">
        <RefreshCw class="w-4 h-4 inline mr-1" /> Refresh Reminders
      </button>
    </div>

    <Loader v-if="store.loading" />

    <div v-else class="space-y-2">
      <div
        v-for="n in store.items"
        :key="n._id"
        class="glass-card p-4 flex items-center gap-3"
        :class="n.isRead ? 'opacity-60' : ''"
      >
        <div
          class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
          :class="{
            'bg-secondary-100 text-secondary-700': n.type === 'Interview',
            'bg-red-100 text-red-700': n.type === 'Deadline',
            'bg-amber-100 text-amber-700': n.type === 'Follow-up',
          }"
        >
          <component :is="iconFor(n.type)" class="w-4 h-4" />
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium text-primary-900 dark:text-white">{{ n.message }}</p>
          <p class="text-xs text-primary-500 dark:text-surface/60">{{ fmt(n.dueDate) }}</p>
        </div>
        <button v-if="!n.isRead" class="btn-ghost text-xs" @click="store.markAsRead(n._id)">Mark read</button>
        <button class="btn-ghost p-1.5 text-red-600" @click="store.remove(n._id)"><Trash2 class="w-4 h-4" /></button>
      </div>
      <p v-if="store.items.length === 0" class="text-sm text-primary-400 text-center py-10">
        No reminders. Click "Refresh Reminders" to check for upcoming interviews and deadlines.
      </p>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { RefreshCw, Users, AlarmClock, Trash2 } from 'lucide-vue-next';
import { useNotificationsStore } from '../stores/notifications';
import Loader from '../components/ui/Loader.vue';

const store = useNotificationsStore();

function iconFor(type) {
  return type === 'Interview' ? Users : AlarmClock;
}
function fmt(d) {
  return new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
async function handleSync() {
  await store.sync();
}

onMounted(() => store.fetchAll());
</script>
