import type { RequestHandler } from 'express';
import * as s from './crop.service.js';
import { cropBody } from './crop.validation.js';
import { oid } from '../../utils/http.js';
export const list: RequestHandler = async (_q, res) => { res.json({ success: true, data: await s.list() }); };
export const create: RequestHandler = async (req, res) => { res.status(201).json({ success: true, data: await s.create(cropBody.parse(req.body)) }); };
export const update: RequestHandler = async (req, res) => { res.json({ success: true, data: await s.update(oid.parse(req.params.id), cropBody.partial().parse(req.body)) }); };
export const remove: RequestHandler = async (req, res) => { res.json({ success: true, data: await s.remove(oid.parse(req.params.id)) }); };
