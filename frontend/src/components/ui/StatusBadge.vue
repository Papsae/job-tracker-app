<template>
  <span class="badge" :style="{ backgroundColor: colors.bg, color: colors.text }">
    {{ status }}
  </span>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({ status: { type: String, required: true } });

const map = {
  Wishlist: { bg: '#e5e7eb', text: '#374151' },
  Applied: { bg: '#dbeafe', text: '#1e40af' },
  'HR Interview': { bg: '#fef3c7', text: '#92400e' },
  'Technical Interview': { bg: '#fed7aa', text: '#9a3412' },
  'Technical Exam': { bg: '#e9d5ff', text: '#6b21a8' },
  'Final Interview': { bg: '#fbcfe8', text: '#9d174d' },
  'Job Offer': { bg: '#bbf7d0', text: '#166534' },
  Accepted: { bg: '#4bddb7', text: '#0e241f' },
  Rejected: { bg: '#fecaca', text: '#991b1b' },
};

const colors = computed(() => map[props.status] || { bg: '#e5e7eb', text: '#374151' });
</script>
