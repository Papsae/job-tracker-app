<template>
  <div class="flex items-center gap-3 p-2.5 rounded-lg bg-white/50 dark:bg-white/5 group">
    <button
      class="w-5 h-5 rounded border-2 flex items-center justify-center shrink-0"
      :class="task.status === 'Completed' ? 'bg-secondary border-secondary' : 'border-primary-300 dark:border-white/20'"
      @click="$emit('toggle')"
    >
      <Check v-if="task.status === 'Completed'" class="w-3.5 h-3.5 text-white" />
    </button>
    <div class="min-w-0 flex-1">
      <p
        class="text-sm font-medium truncate"
        :class="task.status === 'Completed' ? 'line-through text-primary-400' : 'text-primary-900 dark:text-white'"
      >
        {{ task.title }}
      </p>
      <p v-if="task.dueDate" class="text-xs text-primary-500 dark:text-surface/60">
        Due {{ new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) }}
      </p>
    </div>
    <span
      class="badge text-[10px] shrink-0"
      :class="{
        'bg-red-100 text-red-700': task.priority === 'High',
        'bg-yellow-100 text-yellow-700': task.priority === 'Medium',
        'bg-gray-100 text-gray-700': task.priority === 'Low',
      }"
    >
      {{ task.priority }}
    </span>
    <button class="opacity-0 group-hover:opacity-100 text-red-500 shrink-0" @click="$emit('delete')">
      <Trash2 class="w-4 h-4" />
    </button>
  </div>
</template>

<script setup>
import { Check, Trash2 } from 'lucide-vue-next';
defineProps({ task: { type: Object, required: true } });
defineEmits(['toggle', 'delete']);
</script>
