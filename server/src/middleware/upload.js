// Accepts image uploads into memory; services/storage.service.js writes them to disk.
import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const images = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) =>
    /^image\/(jpeg|png|webp|heic|heif|gif)$/.test(file.mimetype) ? cb(null, true) : cb(AppError.badRequest('Only image files can be uploaded.')),
});

export const uploadImages = (field, max) => images.array(field, max);
export const uploadImage = (field) => images.single(field);
