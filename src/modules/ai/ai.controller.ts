import type { RequestHandler } from 'express';
import * as s from './ai.service.js';
import { chat } from './ai.validation.js';
export const send: RequestHandler = async (req, res) => { res.json({ success: true, data: await s.chat(chat.parse(req.body).message) }); };
