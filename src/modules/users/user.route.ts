import { Router } from 'express';
import * as c from './user.controller.js';
import { authenticate } from '../../middleware/auth.js';
export const users = Router().get('/me', authenticate, c.me).patch('/me', authenticate, c.updateMe);
