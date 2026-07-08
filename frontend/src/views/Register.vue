<template>
  <div class="min-h-screen flex items-center justify-center bg-surface dark:bg-primary-900 p-4">
    <div class="w-full max-w-md glass-card p-8">
      <div class="flex flex-col items-center mb-6">
        <div class="w-14 h-14 rounded-xl bg-primary flex items-center justify-center text-secondary-300 font-bold text-2xl mb-3">
          JT
        </div>
        <h1 class="text-2xl font-bold text-primary-900 dark:text-white">Create your account</h1>
        <p class="text-sm text-primary-600 dark:text-surface/70 mt-1">Start tracking your job search today</p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="text-sm font-medium text-primary-800 dark:text-surface/90">Full Name</label>
          <input v-model="form.name" type="text" required class="input-field mt-1" placeholder="Juan Dela Cruz" />
        </div>
        <div>
          <label class="text-sm font-medium text-primary-800 dark:text-surface/90">Email</label>
          <input v-model="form.email" type="email" required class="input-field mt-1" placeholder="you@example.com" />
        </div>
        <div>
          <label class="text-sm font-medium text-primary-800 dark:text-surface/90">Password</label>
          <input v-model="form.password" type="password" required minlength="6" class="input-field mt-1" placeholder="At least 6 characters" />
        </div>

        <p v-if="auth.error" class="text-sm text-red-600">{{ auth.error }}</p>

        <button type="submit" class="btn-primary w-full" :disabled="auth.loading">
          {{ auth.loading ? 'Creating account...' : 'Create Account' }}
        </button>
      </form>

      <p class="text-sm text-center mt-6 text-primary-700 dark:text-surface/80">
        Already have an account?
        <RouterLink to="/login" class="text-secondary-600 dark:text-secondary-300 font-semibold hover:underline">
          Sign in
        </RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const auth = useAuthStore();

const form = reactive({ name: '', email: '', password: '' });

async function handleSubmit() {
  const ok = await auth.register(form);
  if (ok) router.push('/');
}
</script>
