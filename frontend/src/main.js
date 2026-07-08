import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import './assets/css/main.css';
import { useAuthStore } from './stores/auth';
import { useUiStore } from './stores/ui';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);

// Initialize auth state & theme from localStorage before mount
const authStore = useAuthStore();
authStore.initFromStorage();

const uiStore = useUiStore();
uiStore.initTheme();

app.mount('#app');
