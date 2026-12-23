import { z } from 'zod';
export const cropBody = z.object({ name: z.string().min(2), description: z.string().min(2), image: z.url(), season: z.string().min(2), category: z.enum(['Fruit', 'Vegetable', 'Rice & Grain', 'Fish', 'Honey & Dairy', 'Spice']), isActive: z.boolean().optional() });
