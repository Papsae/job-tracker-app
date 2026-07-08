<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-primary-900 dark:text-white">Calendar</h2>
      <div class="flex items-center gap-2">
        <button class="btn-ghost p-2" @click="prevMonth"><ChevronLeft class="w-5 h-5" /></button>
        <span class="font-semibold text-primary-800 dark:text-white w-36 text-center">{{ monthLabel }}</span>
        <button class="btn-ghost p-2" @click="nextMonth"><ChevronRight class="w-5 h-5" /></button>
      </div>
    </div>

    <div class="flex gap-3 text-xs">
      <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-secondary inline-block"></span> Interview</span>
      <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-red-500 inline-block"></span> Deadline</span>
      <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span> Follow-up (task)</span>
    </div>

    <Loader v-if="loading" />

    <div v-else class="glass-card p-3 md:p-4">
      <div class="grid grid-cols-7 text-center text-xs font-semibold text-primary-500 dark:text-surface/60 mb-2">
        <div v-for="d in ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']" :key="d">{{ d }}</div>
      </div>
      <div class="grid grid-cols-7 gap-1">
        <div
          v-for="(day, i) in calendarDays"
          :key="i"
          class="min-h-[90px] rounded-lg p-1.5 text-xs"
          :class="day ? 'bg-white/40 dark:bg-white/5' : ''"
        >
          <template v-if="day">
            <p class="font-semibold text-primary-700 dark:text-surface/80 mb-1">{{ day.date.getDate() }}</p>
            <div class="space-y-0.5">
              <div
                v-for="(evt, j) in day.events"
                :key="j"
                class="truncate rounded px-1 py-0.5 text-[10px] text-white"
                :class="{
                  'bg-secondary-400': evt.type === 'Interview',
                  'bg-red-500': evt.type === 'Deadline',
                  'bg-amber-500': evt.type === 'Follow-up',
                }"
                :title="evt.title"
              >
                {{ evt.title }}
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';
import { useApplicationsStore } from '../stores/applications';
import { useTasksStore } from '../stores/tasks';
import Loader from '../components/ui/Loader.vue';

const appStore = useApplicationsStore();
const taskStore = useTasksStore();
const loading = ref(true);
const current = ref(new Date());
const events = ref([]); // { date: Date, type, title }

const monthLabel = computed(() =>
  current.value.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
);

const calendarDays = computed(() => {
  const year = current.value.getFullYear();
  const month = current.value.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = firstDay.getDay();

  const days = [];
  for (let i = 0; i < startOffset; i += 1) days.push(null);
  for (let d = 1; d <= lastDay.getDate(); d += 1) {
    const date = new Date(year, month, d);
    const dayEvents = events.value.filter(
      (e) =>
        e.date.getFullYear() === date.getFullYear() &&
        e.date.getMonth() === date.getMonth() &&
        e.date.getDate() === date.getDate()
    );
    days.push({ date, events: dayEvents });
  }
  return days;
});

function prevMonth() {
  current.value = new Date(current.value.getFullYear(), current.value.getMonth() - 1, 1);
}
function nextMonth() {
  current.value = new Date(current.value.getFullYear(), current.value.getMonth() + 1, 1);
}

async function load() {
  loading.value = true;
  const [apps] = await Promise.all([appStore.fetchAllUnpaginated(), taskStore.fetchAll()]);

  const evts = [];
  apps.forEach((app) => {
    if (app.interviewDate) {
      evts.push({ date: new Date(app.interviewDate), type: 'Interview', title: `${app.companyName} interview` });
    }
    if (app.applicationDeadline) {
      evts.push({ date: new Date(app.applicationDeadline), type: 'Deadline', title: `${app.companyName} deadline` });
    }
  });
  taskStore.items.forEach((t) => {
    if (t.dueDate && t.status === 'Pending') {
      evts.push({ date: new Date(t.dueDate), type: 'Follow-up', title: t.title });
    }
  });

  events.value = evts;
  loading.value = false;
}

onMounted(load);
</script>
