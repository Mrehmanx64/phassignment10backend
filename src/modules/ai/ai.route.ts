import { Router } from 'express';
import { send, describe } from './ai.controller.js';
import { requireUser, requireVerifiedOperator } from '../../middleware/auth.js';
export const ai = Router().post('/chat', requireUser, send).post('/description', requireVerifiedOperator, describe);
