import type { RequestHandler } from 'express';
import * as s from './order.service.js';
import { orderBody } from './order.validation.js';
export const create: RequestHandler = async (req, res) => { res.status(201).json({ success: true, data: await s.create(orderBody.parse(req.body), res.locals.user) }); };
export const mine: RequestHandler = async (_q, res) => { res.json({ success: true, data: await s.mine(res.locals.user.email) }); };
