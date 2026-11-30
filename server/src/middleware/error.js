// Turns every error into a consistent JSON response: { success: false, message, errors? }
import { ZodError } from 'zod';
import multer from 'multer';
import { AppError } from '../utils/AppError.js';
import { isProd } from '../config/env.js';

export function notFound(req, _res, next) {
  next(AppError.notFound(`No route for ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    const errors = {};
    for (const i of err.issues) errors[i.path.join('.') || '_'] ??= i.message;
    return res.status(400).json({ success: false, message: 'Please check the highlighted fields.', errors });
  }
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'A photo is too large.' : err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE' ? 'Too many photos.' : 'Upload failed.';
    return res.status(400).json({ success: false, message: msg });
  }
  if (err instanceof AppError) {
    return res.status(err.status).json({ success: false, message: err.message, ...(err.details ? { errors: err.details } : {}) });
  }
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ success: false, message: 'Invalid JSON.' });
  const status = err?.status || err?.statusCode;
  if (status >= 400 && status < 500) return res.status(status).json({ success: false, message: status === 404 ? 'Not found.' : err.message });

  console.error(`[${req.method} ${req.originalUrl}]`, err);
  res.status(500).json({ success: false, message: 'Something went wrong on our side.', ...(isProd ? {} : { detail: err.message }) });
}
