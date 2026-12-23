import { Router } from 'express';
import * as c from './crop.controller.js';
import { requireAdmin } from '../../middleware/auth.js';
export const crops = Router().get('/', c.list).post('/', requireAdmin, c.create).patch('/:id', requireAdmin, c.update).delete('/:id', requireAdmin, c.remove);
