import type { RequestHandler } from 'express';
import * as s from './payment.service.js';
import { callback } from './payment.validation.js';
import { env } from '../../config/env.js';
export const handle = (kind: 'success' | 'fail' | 'cancel'): RequestHandler => async (req, res) => {
  const { tran_id, val_id } = callback.parse(req.body);
  const path = kind === 'success' ? await s.success(tran_id, val_id) : await s.unpaid(tran_id, kind === 'fail' ? 'FAILED' : 'CANCELLED');
  res.redirect(303, `${env.CLIENT_URL}/payment/${path}`);
};
export const mine: RequestHandler = async (_q, res) => { res.json({ success: true, data: await s.mine(res.locals.user.email) }); };
