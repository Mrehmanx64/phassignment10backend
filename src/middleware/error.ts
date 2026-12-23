import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/http.js';
export const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = err instanceof AppError ? err.status : err instanceof ZodError ? 400 : err.code === 11000 ? 409 : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ success: false, message: err instanceof ZodError ? err.issues[0].message : status === 500 ? 'Something went wrong' : err.code === 11000 ? 'That record already exists' : err.message });
};
