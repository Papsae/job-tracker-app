<template>
  <div class="space-y-4">
    <h2 class="text-xl font-bold text-primary-900 dark:text-white">Kanban Board</h2>
    <p class="text-sm text-primary-600 dark:text-surface/70">Drag a card to a new column to update its status.</p>

    <Loader v-if="loading" />

    <div v-else class="flex gap-4 overflow-x-auto pb-4">
      <div v-for="col in columns" :key="col" class="w-72 shrink-0">
        <div class="glass-card p-3 h-full flex flex-col">
          <div class="flex items-center justify-between mb-3 px-1">
            <h3 class="font-semibold text-sm text-primary-800 dark:text-white">{{ col }}</h3>
            <span class="badge bg-primary-100 dark:bg-white/10 text-primary-700 dark:text-surface/80">
              {{ grouped[col]?.length || 0 }}
            </span>
          </div>
          <draggable
            :list="grouped[col]"
            group="applications"
            item-key="_id"
            class="space-y-2 min-h-[100px] flex-1"
            @change="(evt) => onChange(evt, col)"
          >
            <template #item="{ element }">
              <div class="bg-white/70 dark:bg-primary-700/50 rounded-lg p-3 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow">
                <p class="font-medium text-sm text-primary-900 dark:text-white truncate">{{ element.companyName }}</p>
                <p class="text-xs text-primary-500 dark:text-surface/60 truncate">{{ element.position }}</p>
                <div class="flex items-center justify-between mt-2">
                  <span
                    class="badge text-[10px]"
                    :class="{
                      'bg-red-100 text-red-700': element.priority === 'High',
                      'bg-yellow-100 text-yellow-700': element.priority === 'Medium',
                      'bg-gray-100 text-gray-700': element.priority === 'Low',
                    }"
                  >
                    {{ element.priority }}
                  </span>
                  <RouterLink :to="`/applications/${element._id}`" class="text-[11px] text-secondary-600 hover:underline">
                    View
                  </RouterLink>
                </div>
              </div>
            </template>
          </draggable>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import draggable from 'vuedraggable';
import { useApplicationsStore } from '../stores/applications';
import Loader from '../components/ui/Loader.vue';

const store = useApplicationsStore();
const loading = ref(true);

const columns = [
  'Wishlist', 'Applied', 'HR Interview', 'Technical Exam', 'Technical Interview',
  'Final Interview', 'Offer', 'Rejected', 'Accepted',
];

// Map "Offer" column label -> actual DB status "Job Offer"
const statusMap = { Offer: 'Job Offer' };
const reverseMap = { 'Job Offer': 'Offer' };

const grouped = reactive(Object.fromEntries(columns.map((c) => [c, []])));

async function load() {
  loading.value = true;
  const apps = await store.fetchAllUnpaginated();
  columns.forEach((c) => (grouped[c] = []));
  apps.forEach((app) => {
    const col = reverseMap[app.status] || app.status;
    if (grouped[col]) grouped[col].push(app);
  });
  loading.value = false;
}

async function onChange(evt, col) {
  if (evt.added) {
    const app = evt.added.element;
    const newStatus = statusMap[col] || col;
    try {
      await store.updateStatus(app._id, newStatus);
    } catch {
      load(); // revert on failure
    }
  }
}

onMounted(load);
</script>
