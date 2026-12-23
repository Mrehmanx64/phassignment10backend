import { z } from 'zod';
export class AppError extends Error { constructor(public status: number, message: string) { super(message); } }
export const fail = (status: number, message: string): never => { throw new AppError(status, message); };
export const oid = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
