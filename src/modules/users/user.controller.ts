import type { RequestHandler } from 'express';
import * as s from './user.service.js';
import { profile } from './user.validation.js';
export const me: RequestHandler = (_q, res) => { res.json({ success: true, data: res.locals.user }); };
export const updateMe: RequestHandler = async (req, res) => { res.json({ success: true, data: await s.update(res.locals.user.id, profile.parse(req.body)) }); };
