// Where uploaded files live on disk.
//   <UPLOAD_DIR>/gallery/  public portfolio images  → served at /uploads/gallery/*
//   <UPLOAD_DIR>/private/  client references & progress photos → only via /api/files/:id
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './env.js';

export const serverRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const uploadRoot = resolve(serverRoot, env.UPLOAD_DIR);
export const galleryDir = join(uploadRoot, 'gallery');
export const privateDir = join(uploadRoot, 'private');
export const clientDist = resolve(serverRoot, '..', 'client', 'dist');
