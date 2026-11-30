// npm run secret: prints a random JWT_SECRET to paste into server/.env
import crypto from 'node:crypto';
console.log(crypto.randomBytes(48).toString('base64url'));
