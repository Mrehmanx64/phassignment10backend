import { Router } from 'express';
import * as c from './batch.controller.js';
import { requireOperator, requireVerifiedOperator as verified } from '../../middleware/auth.js';
export const batches = Router().get('/', c.list).get('/:id', c.get).post('/', verified, c.create).patch('/:id', verified, c.update).patch('/:id/status', verified, c.status).delete('/:id', requireOperator, c.remove).get('/:id/orders', requireOperator, c.orders);
