import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { serverEnv } from './src/env/server';

export default defineConfig({
  plugins: [pluginReact()],
  source: { entry: { index: './src/index.tsx' } },
  html: {
    title: 'Kaza Shoes — Store management',
    template: './src/index.html',
  },
  server: {
    host: '127.0.0.1',
    port: 3102,
    proxy: {
      '/api': {
        target: serverEnv.API_URL,
        changeOrigin: true,
        pathRewrite: { '^/api': '' },
      },
    },
  },
});
