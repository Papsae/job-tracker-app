<template>
  <div class="max-w-xl space-y-6">
    <h2 class="text-xl font-bold text-primary-900 dark:text-white">Settings</h2>

    <div class="glass-card p-5 space-y-4">
      <h3 class="font-semibold text-primary-800 dark:text-white">Profile</h3>
      <div>
        <label class="text-sm font-medium">Name</label>
        <input v-model="form.name" class="input-field mt-1" />
      </div>
      <div>
        <label class="text-sm font-medium">Email</label>
        <input :value="auth.user?.email" disabled class="input-field mt-1 opacity-60" />
      </div>
    </div>

    <div class="glass-card p-5 space-y-4">
      <h3 class="font-semibold text-primary-800 dark:text-white">Goals</h3>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="text-sm font-medium">Weekly Goal</label>
          <input v-model.number="form.weeklyGoal" type="number" min="1" class="input-field mt-1" />
        </div>
        <div>
          <label class="text-sm font-medium">Monthly Goal</label>
          <input v-model.number="form.monthlyGoal" type="number" min="1" class="input-field mt-1" />
        </div>
      </div>
    </div>

    <div class="glass-card p-5 space-y-3">
      <h3 class="font-semibold text-primary-800 dark:text-white">Appearance</h3>
      <div class="flex items-center justify-between">
        <span class="text-sm text-primary-700 dark:text-surface/80">Dark Mode</span>
        <button
          class="w-12 h-6 rounded-full transition-colors relative"
          :class="ui.theme === 'dark' ? 'bg-primary' : 'bg-primary-200'"
          @click="ui.toggleTheme"
        >
          <span
            class="absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform"
            :class="ui.theme === 'dark' ? 'translate-x-6' : 'translate-x-0.5'"
          ></span>
        </button>
      </div>
    </div>

    <button class="btn-primary" @click="handleSave">{{ saved ? 'Saved!' : 'Save Changes' }}</button>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useUiStore } from '../stores/ui';

const auth = useAuthStore();
const ui = useUiStore();
const saved = ref(false);

const form = reactive({ name: '', weeklyGoal: 5, monthlyGoal: 20 });

async function handleSave() {
  await auth.updateProfile({ ...form });
  saved.value = true;
  setTimeout(() => (saved.value = false), 2000);
}

onMounted(() => {
  form.name = auth.user?.name || '';
  form.weeklyGoal = auth.user?.weeklyGoal || 5;
  form.monthlyGoal = auth.user?.monthlyGoal || 20;
});
</script>
