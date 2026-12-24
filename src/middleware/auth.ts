import type { RequestHandler } from 'express';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { env } from '../config/env.js';
import { User } from '../modules/users/user.model.js';
import { AppError as fail } from '../utils/http.js';
const jwks = createRemoteJWKSet(new URL('/api/auth/jwks', env.BETTER_AUTH_URL));
export const verifyToken: RequestHandler = async (req, res, next) => {
  let id: string | undefined;
  try { id = (await jwtVerify(req.headers.authorization?.split(' ')[1] ?? '', jwks, { issuer: env.BETTER_AUTH_URL, audience: env.BETTER_AUTH_URL })).payload.sub; } catch { return res.status(401).json({ success: false, message: 'Unauthorized' }); }
  res.locals.user = await User.findById(id);
  if (!res.locals.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
  next();
};

export const authenticate: RequestHandler = verifyToken;
const role = (name: string): RequestHandler => (_req, res, next) => {
  if (res.locals.user?.role === name) return next();
  return res.status(403).json({ success: false, message: 'Forbidden' });
};
export const requireUser = [verifyToken, role('user')];
export const requireOperator = [verifyToken, role('operator')];
export const requireAdmin = [verifyToken, role('admin')];
export const requireVerifiedOperator = [...requireOperator, ((_req, res, next) => res.locals.user.isVerified ? next() : res.status(403).json({ success: false, message: 'Operator not verified' })) as RequestHandler];
