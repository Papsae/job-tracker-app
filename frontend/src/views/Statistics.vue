<template>
  <div v-if="!stats"><Loader /></div>
  <div v-else class="space-y-6">
    <h2 class="text-xl font-bold text-primary-900 dark:text-white">Statistics</h2>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="glass-card p-4 text-center">
        <p class="text-3xl font-bold text-primary">{{ stats.successRate }}%</p>
        <p class="text-xs text-primary-500 dark:text-surface/60 mt-1">Success Rate</p>
      </div>
      <div class="glass-card p-4 text-center">
        <p class="text-3xl font-bold text-secondary-500">{{ stats.offerRate }}%</p>
        <p class="text-xs text-primary-500 dark:text-surface/60 mt-1">Offer Rate</p>
      </div>
      <div class="glass-card p-4 text-center">
        <p class="text-3xl font-bold text-amber-600">{{ stats.interviewRate }}%</p>
        <p class="text-xs text-primary-500 dark:text-surface/60 mt-1">Interview Rate</p>
      </div>
      <div class="glass-card p-4 text-center">
        <p class="text-3xl font-bold text-red-500">{{ stats.rejectionRate }}%</p>
        <p class="text-xs text-primary-500 dark:text-surface/60 mt-1">Rejection Rate</p>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="glass-card p-5">
        <h3 class="font-bold text-primary-900 dark:text-white mb-4">Applications by Career</h3>
        <div class="h-64">
          <DonutChart :labels="careerLabels" :values="careerValues" />
        </div>
      </div>
      <div class="glass-card p-5">
        <h3 class="font-bold text-primary-900 dark:text-white mb-4">Applications by Status</h3>
        <div class="h-64">
          <DonutChart :labels="statusLabels" :values="statusValues" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useDashboardStore } from '../stores/dashboard';
import Loader from '../components/ui/Loader.vue';
import DonutChart from '../components/charts/DonutChart.vue';

const dashboard = useDashboardStore();
const stats = computed(() => dashboard.statistics);

const careerLabels = computed(() => stats.value?.byCareer.map((c) => c._id) || []);
const careerValues = computed(() => stats.value?.byCareer.map((c) => c.count) || []);
const statusLabels = computed(() => stats.value?.byStatus.map((s) => s._id) || []);
const statusValues = computed(() => stats.value?.byStatus.map((s) => s.count) || []);

onMounted(() => dashboard.fetchStatistics());
</script>
