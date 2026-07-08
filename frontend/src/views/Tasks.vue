<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-primary-900 dark:text-white">Tasks</h2>
      <button class="btn-primary" @click="showModal = true"><Plus class="w-4 h-4 inline mr-1" /> New Task</button>
    </div>

    <Loader v-if="store.loading" />

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="glass-card p-4">
        <h3 class="font-semibold text-primary-800 dark:text-white mb-3">Pending ({{ store.pending.length }})</h3>
        <div class="space-y-2">
          <TaskItem v-for="t in store.pending" :key="t._id" :task="t" @toggle="store.toggleStatus(t)" @delete="handleDelete(t)" />
          <p v-if="store.pending.length === 0" class="text-sm text-primary-400 py-4 text-center">No pending tasks 🎉</p>
        </div>
      </div>
      <div class="glass-card p-4">
        <h3 class="font-semibold text-primary-800 dark:text-white mb-3">Completed ({{ store.completed.length }})</h3>
        <div class="space-y-2">
          <TaskItem v-for="t in store.completed" :key="t._id" :task="t" @toggle="store.toggleStatus(t)" @delete="handleDelete(t)" />
          <p v-if="store.completed.length === 0" class="text-sm text-primary-400 py-4 text-center">Nothing completed yet</p>
        </div>
      </div>
    </div>

    <Modal v-model="showModal" title="New Task" size="sm">
      <form @submit.prevent="handleCreate" class="space-y-3">
        <div>
          <label class="text-sm font-medium">Title *</label>
          <input v-model="form.title" required class="input-field mt-1" placeholder="e.g. Tailor resume" />
        </div>
        <div>
          <label class="text-sm font-medium">Description</label>
          <textarea v-model="form.description" rows="2" class="input-field mt-1"></textarea>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="text-sm font-medium">Due Date</label>
            <input v-model="form.dueDate" type="date" class="input-field mt-1" />
          </div>
          <div>
            <label class="text-sm font-medium">Priority</label>
            <select v-model="form.priority" class="input-field mt-1">
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" class="btn-ghost" @click="showModal = false">Cancel</button>
          <button type="submit" class="btn-primary">Add Task</button>
        </div>
      </form>
    </Modal>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import { Plus } from 'lucide-vue-next';
import { useTasksStore } from '../stores/tasks';
import Loader from '../components/ui/Loader.vue';
import Modal from '../components/ui/Modal.vue';
import TaskItem from '../components/TaskItem.vue';

const store = useTasksStore();
const showModal = ref(false);
const form = reactive({ title: '', description: '', dueDate: '', priority: 'Medium' });

async function handleCreate() {
  await store.create({ ...form });
  showModal.value = false;
  Object.assign(form, { title: '', description: '', dueDate: '', priority: 'Medium' });
}

async function handleDelete(task) {
  await store.remove(task._id);
}

onMounted(() => store.fetchAll());
</script>
