// Every API route, mounted under /api in app.js.
import { Router } from 'express';
import authRoutes from './auth.routes.js';
import publicRoutes from './public.routes.js';
import accountRoutes from './account.routes.js';
import filesRoutes from './files.routes.js';
import adminRoutes from './admin.routes.js';

const api = Router();

api.get('/health', (_req, res) => res.json({ success: true, message: 'Backend is running successfully' }));
api.use('/auth', authRoutes);
api.use('/', publicRoutes);       // /commissions, /bookings, /gallery, /availability
api.use('/me', accountRoutes);    // client's own requests
api.use('/files', filesRoutes);   // private photos
api.use('/admin', adminRoutes);   // Billy only

export default api;
