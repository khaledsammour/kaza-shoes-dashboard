// Node-only configuration. Never import from browser components.
import { loadEnv } from '@rsbuild/core';
import { serverEnvSchema } from './schema';
loadEnv();
export const serverEnv = serverEnvSchema.parse({
  API_URL: process.env.API_URL,
});
