import { Router } from 'express';
import { send } from './ai.controller.js';
import { requireUser } from '../../middleware/auth.js';
export const ai = Router().post('/chat', requireUser, send);
