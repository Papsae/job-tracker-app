<template>
  <Doughnut :data="chartData" :options="options" />
</template>

<script setup>
import { computed } from 'vue';
import { Doughnut } from 'vue-chartjs';
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement } from 'chart.js';

ChartJS.register(Title, Tooltip, Legend, ArcElement);

const props = defineProps({
  labels: { type: Array, required: true },
  values: { type: Array, required: true },
  colors: {
    type: Array,
    default: () => ['#205143', '#4bddb7', '#78ab97', '#a1c4b6', '#20a686', '#9d174d', '#92400e', '#6b21a8', '#1e40af'],
  },
});

const chartData = computed(() => ({
  labels: props.labels,
  datasets: [
    {
      data: props.values,
      backgroundColor: props.colors,
      borderWidth: 2,
      borderColor: '#ffffff',
    },
  ],
}));

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'bottom', labels: { boxWidth: 12, padding: 12 } },
  },
};
</script>
