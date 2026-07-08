<template>
  <Modal v-model="show" title="Are you sure?" size="sm">
    <p class="text-sm text-primary-700 dark:text-surface/80 mb-5">{{ message }}</p>
    <div class="flex justify-end gap-2">
      <button class="btn-ghost" @click="cancel">Cancel</button>
      <button class="bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-lg" @click="confirm">
        Delete
      </button>
    </div>
  </Modal>
</template>

<script setup>
import { ref } from 'vue';
import Modal from './Modal.vue';

const show = ref(false);
const message = ref('This action cannot be undone.');
let resolver = null;

function open(msg) {
  message.value = msg || 'This action cannot be undone.';
  show.value = true;
  return new Promise((resolve) => {
    resolver = resolve;
  });
}

function confirm() {
  show.value = false;
  if (resolver) resolver(true);
}

function cancel() {
  show.value = false;
  if (resolver) resolver(false);
}

defineExpose({ open });
</script>
