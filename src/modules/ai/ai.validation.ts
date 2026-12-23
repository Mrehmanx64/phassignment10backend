import { z } from 'zod';
export const chat = z.object({ message: z.string().trim().min(1).max(500) });
export const description = z.object({ cropName: z.string().min(2).max(60), district: z.string().min(2).max(40), keywords: z.string().min(2).max(200) });
