import 'dotenv/config';
import { z } from 'zod';
const s = z.string().min(1);
export const env = z.object({ PORT: z.coerce.number().default(5000), NODE_ENV: z.string().default('development'), MONGODB_URI: s, CLIENT_URL: z.url(), CORS_ORIGINS: s,
  BETTER_AUTH_SECRET: z.string().min(32), BETTER_AUTH_URL: z.url(), GOOGLE_CLIENT_ID: z.string().optional(), GOOGLE_CLIENT_SECRET: z.string().optional(),
  GEMINI_API_KEY: s, GEMINI_MODEL: s.default('gemini-flash-latest'), SSLCOMMERZ_STORE_ID: s, SSLCOMMERZ_STORE_PASSWORD: s, SSLCOMMERZ_IS_SANDBOX: z.enum(['true', 'false']).default('true') }).parse(process.env);
export const origins = env.CORS_ORIGINS.split(',');
