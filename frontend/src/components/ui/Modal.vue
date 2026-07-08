<template>
  <Teleport to="body">
    <transition name="modal-fade">
      <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="close"></div>
        <div
          class="relative w-full glass-card !bg-white dark:!bg-primary-800 p-5 md:p-6 max-h-[90vh] overflow-y-auto"
          :class="sizeClass"
        >
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-bold text-primary-900 dark:text-white">{{ title }}</h3>
            <button class="btn-ghost p-1.5" @click="close">
              <X class="w-5 h-5" />
            </button>
          </div>
          <slot />
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue';
import { X } from 'lucide-vue-next';

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: '' },
  size: { type: String, default: 'md' }, // sm, md, lg, xl
});
const emit = defineEmits(['update:modelValue']);

const sizeClass = computed(() => ({
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}[props.size]));

function close() {
  emit('update:modelValue', false);
}
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>
