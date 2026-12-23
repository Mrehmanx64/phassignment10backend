import { z } from 'zod';
// transaction id is "<orderId>-<random>"
export const callback = z.looseObject({ tran_id: z.string().regex(/^[a-f\d]{24}-[a-f\d]{4}$/), val_id: z.string().optional() });
