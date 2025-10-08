import { createApp } from 'vue';
import App from './App.vue';
import './style.css';
import { router } from './router/index.ts';
import { provideApollo } from './apollo/client.ts';

const app = createApp(App);
provideApollo(app, { baseUrl: 'http://localhost:8055/graphql', token: 'jason' });
app.use(router).mount('#app');
