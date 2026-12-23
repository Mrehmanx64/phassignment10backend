import { Router } from 'express';
import * as c from './admin.controller.js';
import { requireAdmin, requireOperator } from '../../middleware/auth.js';
export const admin = Router().get('/users', requireAdmin, c.users).patch('/users/:id/verify', requireAdmin, c.verify).get('/batches', requireAdmin, c.batches).get('/payments', requireAdmin, c.payments).get('/stats', requireAdmin, c.stats).get('/crops', requireAdmin, c.crops);
export const operator = Router().get('/stats', requireOperator, c.operatorStats).get('/batches', requireOperator, c.operatorBatches).get('/orders', requireOperator, c.operatorOrders);
