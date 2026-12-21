import { defineConfig } from 'umi';

export default defineConfig({
  npmClient: 'npm',
  title: 'Semillero · Cuaderno de primavera',
  routes: [{ path: '/', component: 'index' }],
  history: { type: 'hash' },
  publicPath: process.env.NODE_ENV === 'production' ? './' : '/',
});
