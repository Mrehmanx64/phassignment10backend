import type { RequestHandler } from 'express';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { env } from '../config/env.js';
import { User } from '../modules/users/user.model.js';
import { fail } from '../utils/http.js';
const jwks = createRemoteJWKSet(new URL('/api/auth/jwks', env.BETTER_AUTH_URL));
export const authenticate: RequestHandler = async (req, res, next) => {
  let id: string | undefined;
  try { id = (await jwtVerify(req.headers.authorization?.split(' ')[1] ?? '', jwks, { issuer: env.BETTER_AUTH_URL, audience: env.BETTER_AUTH_URL })).payload.sub; } catch { fail(401, 'Unauthorized'); }
  res.locals.user = (await User.findById(id)) ?? fail(401, 'Unauthorized');
  next();
};
const role = (name: string): RequestHandler => (_req, res, next) => res.locals.user.role === name ? next() : fail(403, 'Forbidden');
export const requireUser = [authenticate, role('user')];
export const requireOperator = [authenticate, role('operator')];
export const requireAdmin = [authenticate, role('admin')];
export const requireVerifiedOperator = [...requireOperator, ((_req, res, next) => res.locals.user.isVerified ? next() : fail(403, 'Operator not verified')) as RequestHandler];
