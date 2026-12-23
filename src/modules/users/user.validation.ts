import { z } from 'zod';
const t = z.string().min(2);
export const profile = z.object({ name: t, image: z.url(), phone: z.string().min(8), district: t, address: t, farmName: t }).partial();
export const verifyBody = z.object({ isVerified: z.boolean() });
