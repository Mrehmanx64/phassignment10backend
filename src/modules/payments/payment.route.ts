import { Router } from 'express';
import * as c from './payment.controller.js';
import { requireUser } from '../../middleware/auth.js';
export const payments = Router().post('/success', c.handle('success')).post('/fail', c.handle('fail')).post('/cancel', c.handle('cancel')).get('/my', requireUser, c.mine);
