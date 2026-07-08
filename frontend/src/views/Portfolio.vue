<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-primary-900 dark:text-white">Portfolio Tracker</h2>
      <button class="btn-primary" @click="openCreate"><Plus class="w-4 h-4 inline mr-1" /> New Project</button>
    </div>

    <Loader v-if="store.loading" />

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-for="p in store.items" :key="p._id" class="glass-card p-4 flex flex-col">
        <div class="flex items-start justify-between mb-2">
          <h3 class="font-semibold text-primary-900 dark:text-white">{{ p.projectName }}</h3>
          <span class="badge bg-primary-100 dark:bg-white/10 text-primary-700 dark:text-surface/80 shrink-0">{{ p.status }}</span>
        </div>
        <p class="text-xs text-primary-500 dark:text-surface/60 mb-3">{{ p.description }}</p>
        <div class="flex flex-wrap gap-1 mb-3">
          <span v-for="t in p.technology" :key="t" class="badge bg-secondary-100 text-secondary-700 text-[10px]">{{ t }}</span>
        </div>
        <div class="flex gap-3 mt-auto text-sm">
          <a v-if="p.githubLink" :href="p.githubLink" target="_blank" class="text-primary-600 dark:text-secondary-300 hover:underline flex items-center gap-1">
            <Github class="w-4 h-4" /> Code
          </a>
          <a v-if="p.liveDemo" :href="p.liveDemo" target="_blank" class="text-primary-600 dark:text-secondary-300 hover:underline flex items-center gap-1">
            <ExternalLink class="w-4 h-4" /> Live
          </a>
        </div>
        <div class="flex justify-end gap-1 mt-3 pt-3 border-t border-primary-100 dark:border-white/10">
          <button class="btn-ghost p-1.5" @click="openEdit(p)"><Pencil class="w-4 h-4" /></button>
          <button class="btn-ghost p-1.5 text-red-600" @click="store.remove(p._id)"><Trash2 class="w-4 h-4" /></button>
        </div>
      </div>
      <p v-if="store.items.length === 0" class="text-sm text-primary-400 col-span-full text-center py-10">
        No projects yet. Add your first portfolio project!
      </p>
    </div>

    <Modal v-model="showModal" :title="editing ? 'Edit Project' : 'New Project'" size="md">
      <form @submit.prevent="handleSubmit" class="space-y-3">
        <div>
          <label class="text-sm font-medium">Project Name *</label>
          <input v-model="form.projectName" required class="input-field mt-1" />
        </div>
        <div>
          <label class="text-sm font-medium">Technology (comma-separated)</label>
          <input v-model="techInput" class="input-field mt-1" placeholder="Vue, Node.js, MongoDB" />
        </div>
        <div>
          <label class="text-sm font-medium">Description</label>
          <textarea v-model="form.description" rows="2" class="input-field mt-1"></textarea>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="text-sm font-medium">GitHub Link</label>
            <input v-model="form.githubLink" class="input-field mt-1" placeholder="https://github.com/..." />
          </div>
          <div>
            <label class="text-sm font-medium">Live Demo</label>
            <input v-model="form.liveDemo" class="input-field mt-1" placeholder="https://..." />
          </div>
        </div>
        <div>
          <label class="text-sm font-medium">Status</label>
          <select v-model="form.status" class="input-field mt-1">
            <option>Planning</option>
            <option>In Progress</option>
            <option>Completed</option>
            <option>Archived</option>
          </select>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" class="btn-ghost" @click="showModal = false">Cancel</button>
          <button type="submit" class="btn-primary">{{ editing ? 'Update' : 'Add' }} Project</button>
        </div>
      </form>
    </Modal>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue';
import { Plus, Github, ExternalLink, Pencil, Trash2 } from 'lucide-vue-next';
import { useProjectsStore } from '../stores/projects';
import Loader from '../components/ui/Loader.vue';
import Modal from '../components/ui/Modal.vue';

const store = useProjectsStore();
const showModal = ref(false);
const editing = ref(null);
const techInput = ref('');

const form = reactive({
  projectName: '', description: '', githubLink: '', liveDemo: '', status: 'In Progress',
});

function openCreate() {
  editing.value = null;
  Object.assign(form, { projectName: '', description: '', githubLink: '', liveDemo: '', status: 'In Progress' });
  techInput.value = '';
  showModal.value = true;
}

function openEdit(p) {
  editing.value = p;
  Object.assign(form, p);
  techInput.value = (p.technology || []).join(', ');
  showModal.value = true;
}

async function handleSubmit() {
  const payload = { ...form, technology: techInput.value.split(',').map((t) => t.trim()).filter(Boolean) };
  if (editing.value) {
    await store.update(editing.value._id, payload);
  } else {
    await store.create(payload);
  }
  showModal.value = false;
}

onMounted(() => store.fetchAll());
</script>
