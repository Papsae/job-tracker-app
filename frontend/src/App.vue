<template>
  <div class="min-h-screen">
    <template v-if="isAuthRoute">
      <router-view />
    </template>
    <template v-else>
      <div class="flex h-screen overflow-hidden">
        <Sidebar />
        <div class="flex-1 flex flex-col overflow-hidden">
          <Navbar />
          <main class="flex-1 overflow-y-auto p-4 md:p-6">
            <router-view v-slot="{ Component }">
              <transition name="fade" mode="out-in">
                <component :is="Component" />
              </transition>
            </router-view>
          </main>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import Sidebar from './components/Sidebar.vue';
import Navbar from './components/Navbar.vue';

const route = useRoute();
const isAuthRoute = computed(() => ['Login', 'Register'].includes(route.name));
</script>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
