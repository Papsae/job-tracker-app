<template>
  <Bar :data="chartData" :options="options" />
</template>

<script setup>
import { computed } from 'vue';
import { Bar } from 'vue-chartjs';
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
} from 'chart.js';

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

const props = defineProps({
  labels: { type: Array, required: true },
  values: { type: Array, required: true },
});

const chartData = computed(() => ({
  labels: props.labels,
  datasets: [
    {
      label: 'Applications',
      data: props.values,
      backgroundColor: '#4bddb7',
      hoverBackgroundColor: '#205143',
      borderRadius: 6,
      maxBarThickness: 28,
    },
  ],
}));

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
  },
  scales: {
    y: { beginAtZero: true, ticks: { precision: 0 } },
  },
};
</script>
