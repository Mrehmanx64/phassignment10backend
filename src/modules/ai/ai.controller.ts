import type { RequestHandler } from 'express';
import * as s from './ai.service.js';
import { chat, description } from './ai.validation.js';
export const send: RequestHandler = async (req, res) => { res.json({ success: true, data: await s.chat(chat.parse(req.body).message) }); };
export const describe: RequestHandler = async (req, res) => { res.json({ success: true, data: await s.describe(description.parse(req.body)) }); };
