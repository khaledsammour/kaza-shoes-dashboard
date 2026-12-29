import { clientEnvSchema } from './schema';
export const clientEnv = clientEnvSchema.parse({
  PUBLIC_STOREFRONT_URL: process.env.PUBLIC_STOREFRONT_URL,
});
