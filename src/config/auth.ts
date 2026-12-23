import mongoose from 'mongoose';
import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { jwt } from 'better-auth/plugins';
import { env, origins } from './env.js';
await mongoose.connect(env.MONGODB_URI);
const text = { type: 'string' as const, required: false };
const google = env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET ? { google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } } : {};
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL, secret: env.BETTER_AUTH_SECRET, trustedOrigins: origins,
  database: mongodbAdapter(mongoose.connection.db as any),
  emailAndPassword: { enabled: true, minPasswordLength: 6 }, socialProviders: google,
  user: { modelName: 'users', additionalFields: { role: { ...text, defaultValue: 'user' }, phone: text, district: text, address: text, farmName: text,
    isVerified: { type: 'boolean', defaultValue: false, input: false } } },
  databaseHooks: { user: {
    create: { before: async (u: any) => ({ data: { ...u, role: u.role === 'operator' ? 'operator' : 'user' } }) },
    update: { before: async (d: any) => { if ('role' in d) return false; } } } },
  advanced: env.NODE_ENV === 'production' ? { defaultCookieAttributes: { sameSite: 'none', secure: true } } : {},
  plugins: [jwt()],
});
