import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/http.js';
export const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = err instanceof AppError ? err.status : err instanceof ZodError ? 400 : err.code === 11000 ? 409 : 500;
  if (status === 500) console.error(err);
  const message = err.message ?? 'Something went wrong';
  res.status(status).json({ success: false, message });
};
