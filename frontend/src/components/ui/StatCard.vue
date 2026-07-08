<template>
  <div class="glass-card p-4 flex items-center gap-4 hover:scale-[1.02] transition-transform duration-200">
    <div
      class="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
      :style="{ backgroundColor: color + '22', color: color }"
    >
      <component :is="icon" class="w-6 h-6" />
    </div>
    <div class="min-w-0">
      <p class="text-2xl font-bold text-primary-900 dark:text-white leading-tight">{{ value }}</p>
      <p class="text-xs text-primary-600 dark:text-surface/70 truncate">{{ label }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [Number, String], required: true },
  icon: { type: [Object, Function], required: true },
  color: { type: String, default: '#205143' },
});
</script>
