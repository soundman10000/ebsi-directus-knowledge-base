import { createApp } from 'vue';
import App from './App.vue';
import './style.css';
import { router } from './router/index.ts';
import { provideApollo } from './apollo/client.ts';
import VCalendar from 'v-calendar';
import 'v-calendar/style.css';

const app = createApp(App);

const baseUrl = import.meta.env.DEV
  ? '/api'
  : (import.meta.env.VITE_API_BASE as string | undefined) || 'http://localhost:8055';


provideApollo(app, { baseUrl, token: 'jason' });
app.use(router).use(VCalendar, {}).mount('#app');
