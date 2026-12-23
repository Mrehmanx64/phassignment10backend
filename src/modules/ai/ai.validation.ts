import { z } from 'zod';
export const chat = z.object({ message: z.string().trim().min(1).max(500) });
