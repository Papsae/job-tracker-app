<template>
  <div class="space-y-4">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
      <h2 class="text-xl font-bold text-primary-900 dark:text-white">Applications</h2>
      <div class="flex flex-wrap gap-2">
        <button class="btn-ghost !bg-white/60 dark:!bg-white/10" @click="handleExport">
          <Download class="w-4 h-4 inline mr-1" /> Export CSV
        </button>
        <button class="btn-primary" @click="openCreate">
          <Plus class="w-4 h-4 inline mr-1" /> Add Application
        </button>
      </div>
    </div>

    <!-- Search & filters -->
    <div class="glass-card p-4 space-y-3">
      <div class="flex gap-2">
        <div class="relative flex-1">
          <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-primary-400" />
          <input
            v-model="store.filters.search"
            @keyup.enter="applyFilters"
            placeholder="Search by company or position..."
            class="input-field pl-9"
          />
        </div>
        <button class="btn-primary" @click="applyFilters">Search</button>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-6 gap-2">
        <select v-model="store.filters.career" @change="applyFilters" class="input-field text-sm">
          <option value="">All Careers</option>
          <option>Civil Engineer</option>
          <option>Web Developer</option>
        </select>
        <select v-model="store.filters.status" @change="applyFilters" class="input-field text-sm">
          <option value="">All Statuses</option>
          <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
        </select>
        <select v-model="store.filters.jobSource" @change="applyFilters" class="input-field text-sm">
          <option value="">All Sources</option>
          <option v-for="s in jobSources" :key="s" :value="s">{{ s }}</option>
        </select>
        <select v-model="store.filters.priority" @change="applyFilters" class="input-field text-sm">
          <option value="">All Priorities</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
        <select v-model="store.filters.jobType" @change="applyFilters" class="input-field text-sm">
          <option value="">All Job Types</option>
          <option v-for="t in jobTypes" :key="t" :value="t">{{ t }}</option>
        </select>
        <select v-model="store.filters.sort" @change="applyFilters" class="input-field text-sm">
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="company">Company</option>
          <option value="position">Position</option>
          <option value="status">Status</option>
        </select>
      </div>
    </div>

    <Loader v-if="store.loading" />

    <div v-else class="glass-card overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="text-left text-primary-600 dark:text-surface/70 border-b border-primary-100 dark:border-white/10">
            <th class="p-3">Company</th>
            <th class="p-3">Position</th>
            <th class="p-3">Career</th>
            <th class="p-3">Status</th>
            <th class="p-3">Priority</th>
            <th class="p-3">Date Applied</th>
            <th class="p-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="app in store.items"
            :key="app._id"
            class="border-b border-primary-50 dark:border-white/5 hover:bg-white/40 dark:hover:bg-white/5"
          >
            <td class="p-3 font-medium text-primary-900 dark:text-white">
              <RouterLink :to="`/applications/${app._id}`" class="hover:underline">{{ app.companyName }}</RouterLink>
            </td>
            <td class="p-3 text-primary-700 dark:text-surface/80">{{ app.position }}</td>
            <td class="p-3 text-primary-700 dark:text-surface/80">{{ app.careerType }}</td>
            <td class="p-3"><StatusBadge :status="app.status" /></td>
            <td class="p-3 text-primary-700 dark:text-surface/80">{{ app.priority }}</td>
            <td class="p-3 text-primary-700 dark:text-surface/80">{{ app.dateApplied ? formatDate(app.dateApplied) : '—' }}</td>
            <td class="p-3">
              <div class="flex justify-end gap-1">
                <button class="btn-ghost p-1.5" @click="openEdit(app)"><Pencil class="w-4 h-4" /></button>
                <button class="btn-ghost p-1.5 text-red-600" @click="handleDelete(app)"><Trash2 class="w-4 h-4" /></button>
              </div>
            </td>
          </tr>
          <tr v-if="store.items.length === 0">
            <td colspan="7" class="p-8 text-center text-primary-400">No applications found. Add your first one!</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="store.pagination.pages > 1" class="flex justify-center gap-2">
      <button
        v-for="p in store.pagination.pages"
        :key="p"
        class="w-8 h-8 rounded-lg text-sm font-medium"
        :class="p === store.pagination.page ? 'bg-primary text-white' : 'bg-white/50 dark:bg-white/10 text-primary-700 dark:text-surface/80'"
        @click="store.fetchAll(p)"
      >
        {{ p }}
      </button>
    </div>

    <Modal v-model="showModal" :title="editingApp ? 'Edit Application' : 'Add Application'" size="xl">
      <ApplicationForm :initial-data="editingApp || {}" :mode="editingApp ? 'edit' : 'create'" @submit="handleFormSubmit" @cancel="showModal = false" />
    </Modal>

    <ConfirmDialog ref="confirmDialog" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { Plus, Search, Download, Pencil, Trash2 } from 'lucide-vue-next';
import { useApplicationsStore } from '../stores/applications';
import Loader from '../components/ui/Loader.vue';
import Modal from '../components/ui/Modal.vue';
import StatusBadge from '../components/ui/StatusBadge.vue';
import ConfirmDialog from '../components/ui/ConfirmDialog.vue';
import ApplicationForm from '../components/ApplicationForm.vue';

const store = useApplicationsStore();
const showModal = ref(false);
const editingApp = ref(null);
const confirmDialog = ref(null);

const jobSources = ['LinkedIn', 'JobStreet', 'Indeed', 'Kalibrr', 'Company Website', 'Referral'];
const jobTypes = ['Full-time', 'Contract', 'Remote', 'Hybrid', 'Onsite'];
const statuses = [
  'Wishlist', 'Applied', 'HR Interview', 'Technical Interview', 'Technical Exam',
  'Final Interview', 'Job Offer', 'Accepted', 'Rejected',
];

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function applyFilters() {
  store.fetchAll(1);
}

function openCreate() {
  editingApp.value = null;
  showModal.value = true;
}

function openEdit(app) {
  editingApp.value = app;
  showModal.value = true;
}

async function handleFormSubmit(payload) {
  if (editingApp.value) {
    await store.update(editingApp.value._id, payload);
  } else {
    await store.create(payload);
  }
  showModal.value = false;
  store.fetchAll(store.pagination.page);
}

async function handleDelete(app) {
  const confirmed = await confirmDialog.value.open(`Delete application to ${app.companyName}? This cannot be undone.`);
  if (confirmed) {
    await store.remove(app._id);
  }
}

async function handleExport() {
  await store.exportCSV();
}

onMounted(() => {
  store.fetchAll();
});
</script>
