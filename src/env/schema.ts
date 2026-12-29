import { z } from 'zod';
export const serverEnvSchema = z.object({
  API_URL: z
    .string()
    .url()
    .refine((value) => /^https?:\/\//.test(value), {
      message: 'API_URL must use HTTP or HTTPS',
    })
    .transform((value) => value.replace(/\/+$/, '')),
});

export const clientEnvSchema = z.object({
  PUBLIC_STOREFRONT_URL: z.string().url(),
});
