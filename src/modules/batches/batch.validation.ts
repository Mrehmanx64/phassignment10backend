import { z } from 'zod';
import { oid } from '../../utils/http.js';
const text = z.string().min(2), num = z.number().positive();
export const batchBody = z.object({ cropId: oid, title: text, description: text, variety: z.string().optional(), district: text, location: z.string().optional(), totalKg: num, pricePerKg: num, minOrderKg: z.number().int().positive(), deliveryCharge: z.number().min(0), harvestDate: z.coerce.date().refine((d) => d > new Date(), 'Must be in the future'), images: z.array(z.url()).min(1) });
export const listQuery = z.object({ search: z.string().max(80).optional(), category: z.string().optional(), district: z.string().optional(), available: z.string().optional(), sort: z.enum(['price_asc', 'price-asc', 'price_desc', 'price-desc', 'harvest']).optional(), page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(50).default(9) });
