// Saves uploaded files to disk. Swap this file for S3/Cloudinary later without touching the rest.
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { join, dirname, extname, normalize, sep } from 'node:path';
import crypto from 'node:crypto';
import { galleryDir, privateDir } from '../config/paths.js';

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'image/heic': '.heic', 'image/heif': '.heif' };
const fileName = (file) => `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${EXT[file.mimetype] || extname(file.originalname || '') || '.bin'}`;

/** Resolve a stored relative path inside a base dir, refusing anything that escapes it. */
function inside(base, rel) {
  const full = normalize(join(base, rel));
  if (!full.startsWith(base + sep)) throw new Error('Invalid file path');
  return full;
}

async function write(full, buffer) {
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, buffer);
}

/** Private file (references, progress). Returns the path relative to privateDir. */
export async function savePrivate(subdir, file) {
  const rel = join(subdir, fileName(file));
  await write(inside(privateDir, rel), file.buffer);
  return rel;
}
export const privatePath = (rel) => inside(privateDir, rel);
export const removePrivate = (rel) => unlink(inside(privateDir, rel)).catch(() => {});

/** Public gallery image. Returns { path, url }. */
export async function saveGallery(file) {
  const rel = fileName(file);
  await write(inside(galleryDir, rel), file.buffer);
  return { path: rel, url: `/uploads/gallery/${rel}` };
}
export const removeGallery = (rel) => unlink(inside(galleryDir, rel)).catch(() => {});
