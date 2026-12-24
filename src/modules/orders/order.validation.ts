import { z } from 'zod';
import { oid } from '../../utils/http.js';
export const orderBody = z.object({ batchId: oid, quantityKg: z.number().int().positive(), buyerPhone: z.string().min(8), deliveryAddress: z.string().min(5), deliveryDistrict: z.string().min(2) });
