<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold text-primary-900 dark:text-white">Notes</h2>
      <button class="btn-primary" @click="createNew"><Plus class="w-4 h-4 inline mr-1" /> New Note</button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-4 gap-4">
      <!-- Notes list -->
      <div class="lg:col-span-1 space-y-2 max-h-[70vh] overflow-y-auto">
        <div
          v-for="note in store.items"
          :key="note._id"
          class="glass-card p-3 cursor-pointer hover:shadow-md transition-shadow"
          :class="active?._id === note._id ? 'ring-2 ring-secondary' : ''"
          @click="selectNote(note)"
        >
          <div class="flex items-start justify-between">
            <p class="font-medium text-sm text-primary-900 dark:text-white truncate">{{ note.title }}</p>
            <Pin v-if="note.pinned" class="w-3.5 h-3.5 text-secondary-500 shrink-0" />
          </div>
          <p class="text-xs text-primary-500 dark:text-surface/60 mt-1 truncate">{{ note.content?.slice(0, 60) }}</p>
        </div>
        <p v-if="store.items.length === 0" class="text-sm text-primary-400 text-center py-6">No notes yet</p>
      </div>

      <!-- Editor + Preview -->
      <div v-if="active" class="lg:col-span-3 glass-card p-4 space-y-3">
        <div class="flex items-center gap-2">
          <input v-model="active.title" @blur="saveActive" class="input-field flex-1 font-semibold" placeholder="Note title" />
          <button class="btn-ghost p-2" @click="togglePin"><Pin class="w-4 h-4" :class="active.pinned ? 'text-secondary-500' : ''" /></button>
          <button class="btn-ghost p-2 text-red-600" @click="handleDelete"><Trash2 class="w-4 h-4" /></button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <textarea
            v-model="active.content"
            @input="scheduleSave"
            rows="16"
            class="input-field font-mono text-sm resize-none"
            placeholder="Write markdown here..."
          ></textarea>
          <div class="input-field overflow-y-auto prose prose-sm dark:prose-invert max-w-none" style="height: fit-content; min-height: 100%;" v-html="renderedMarkdown"></div>
        </div>
      </div>
      <div v-else class="lg:col-span-3 flex items-center justify-center text-primary-400 glass-card p-4">
        Select or create a note to start writing.
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { Plus, Pin, Trash2 } from 'lucide-vue-next';
import { marked } from 'marked';
import { useNotesStore } from '../stores/notes';

const store = useNotesStore();
const active = ref(null);
let saveTimeout = null;

const renderedMarkdown = computed(() => (active.value ? marked.parse(active.value.content || '') : ''));

function selectNote(note) {
  active.value = { ...note };
}

async function createNew() {
  const note = await store.create({ title: 'Untitled Note', content: '' });
  active.value = { ...note };
}

function scheduleSave() {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(saveActive, 600);
}

async function saveActive() {
  if (!active.value) return;
  await store.update(active.value._id, { title: active.value.title, content: active.value.content });
}

async function togglePin() {
  active.value.pinned = !active.value.pinned;
  await store.update(active.value._id, { pinned: active.value.pinned });
}

async function handleDelete() {
  await store.remove(active.value._id);
  active.value = null;
}

onMounted(() => store.fetchAll());
</script>
