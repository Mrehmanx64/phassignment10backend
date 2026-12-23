import { Router } from 'express';
import * as c from './order.controller.js';
import { requireUser } from '../../middleware/auth.js';
export const orders = Router().post('/', requireUser, c.create).get('/my', requireUser, c.mine);
