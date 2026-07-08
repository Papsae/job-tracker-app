<template>
  <div v-if="dashboard.loading && !dashboard.summary">
    <Loader />
  </div>
  <div v-else-if="summary" class="space-y-6">
    <!-- Stat cards -->
    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      <StatCard label="Total Applications" :value="summary.total" :icon="Briefcase" color="#205143" />
      <StatCard label="Civil Engineering" :value="summary.civilEngineering" :icon="HardHat" color="#4bddb7" />
      <StatCard label="Web Developer" :value="summary.webDeveloper" :icon="Code2" color="#20a686" />
      <StatCard label="Pending" :value="summary.pending" :icon="Clock" color="#78ab97" />
      <StatCard label="Interviews" :value="summary.interview" :icon="Users" color="#9a3412" />
      <StatCard label="Technical Exam" :value="summary.technicalExam" :icon="FileCheck" color="#6b21a8" />
      <StatCard label="Offers" :value="summary.offer" :icon="Trophy" color="#166534" />
      <StatCard label="Rejected" :value="summary.rejected" :icon="XCircle" color="#991b1b" />
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Monthly chart -->
      <div class="lg:col-span-2 glass-card p-5">
        <h3 class="font-bold text-primary-900 dark:text-white mb-4">Monthly Applications</h3>
        <div class="h-72">
          <MonthlyBarChart :labels="chartLabels" :values="chartValues" />
        </div>
      </div>

      <!-- Upcoming interviews -->
      <div class="glass-card p-5">
        <h3 class="font-bold text-primary-900 dark:text-white mb-4">Upcoming Interviews</h3>
        <div v-if="summary.upcomingInterviews.length === 0" class="text-sm text-primary-500 dark:text-surface/60">
          No interviews scheduled in the next 14 days.
        </div>
        <ul class="space-y-3">
          <li
            v-for="app in summary.upcomingInterviews"
            :key="app._id"
            class="flex items-center justify-between p-3 rounded-lg bg-white/50 dark:bg-white/5"
          >
            <div class="min-w-0">
              <p class="font-medium text-primary-900 dark:text-white truncate">{{ app.companyName }}</p>
              <p class="text-xs text-primary-500 dark:text-surface/60 truncate">{{ app.position }}</p>
            </div>
            <span class="text-xs font-semibold text-secondary-700 dark:text-secondary-300 whitespace-nowrap ml-2">
              {{ formatDate(app.interviewDate) }}
            </span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Goal tracker -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6" v-if="goals">
      <div class="glass-card p-5">
        <div class="flex justify-between items-center mb-2">
          <h3 class="font-bold text-primary-900 dark:text-white">Weekly Goal</h3>
          <span class="text-sm text-primary-600 dark:text-surface/70">{{ goals.weekly.current }} / {{ goals.weekly.goal }}</span>
        </div>
        <div class="w-full h-3 bg-primary-100 dark:bg-white/10 rounded-full overflow-hidden">
          <div class="h-full bg-secondary rounded-full transition-all" :style="{ width: weeklyPct + '%' }"></div>
        </div>
      </div>
      <div class="glass-card p-5">
        <div class="flex justify-between items-center mb-2">
          <h3 class="font-bold text-primary-900 dark:text-white">Monthly Goal</h3>
          <span class="text-sm text-primary-600 dark:text-surface/70">{{ goals.monthly.current }} / {{ goals.monthly.goal }}</span>
        </div>
        <div class="w-full h-3 bg-primary-100 dark:bg-white/10 rounded-full overflow-hidden">
          <div class="h-full bg-primary rounded-full transition-all" :style="{ width: monthlyPct + '%' }"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { Briefcase, HardHat, Code2, Clock, Users, FileCheck, Trophy, XCircle } from 'lucide-vue-next';
import { useDashboardStore } from '../stores/dashboard';
import StatCard from '../components/ui/StatCard.vue';
import Loader from '../components/ui/Loader.vue';
import MonthlyBarChart from '../components/charts/MonthlyBarChart.vue';

const dashboard = useDashboardStore();
const summary = computed(() => dashboard.summary);
const goals = computed(() => dashboard.goals);

const chartLabels = computed(() => summary.value?.monthlyChart.map((m) => m.label) || []);
const chartValues = computed(() => summary.value?.monthlyChart.map((m) => m.count) || []);

const weeklyPct = computed(() => {
  if (!goals.value) return 0;
  return Math.min(100, (goals.value.weekly.current / Math.max(goals.value.weekly.goal, 1)) * 100);
});
const monthlyPct = computed(() => {
  if (!goals.value) return 0;
  return Math.min(100, (goals.value.monthly.current / Math.max(goals.value.monthly.goal, 1)) * 100);
});

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

onMounted(() => {
  dashboard.fetchSummary();
  dashboard.fetchGoals();
});
</script>
