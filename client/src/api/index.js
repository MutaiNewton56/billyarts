// Every call the browser makes to the server, grouped by area.
import { http } from './client.js';

export { ApiError } from './client.js';

export const auth = {
  me: () => http.get('/auth/me'),
  login: (body) => http.post('/auth/login', body),
  register: (body) => http.post('/auth/register', body),
  logout: () => http.post('/auth/logout'),
  changePassword: (body) => http.post('/auth/password', body),
};

export const site = {
  gallery: () => http.get('/gallery'),
  unavailableDates: () => http.get('/availability'),
  submitCommission: (formData) => http.post('/commissions', formData),
  submitBooking: (body) => http.post('/bookings', body),
};

export const account = {
  requests: () => http.get('/me/requests'),
  request: (type, id) => http.get(`/me/requests/${type}/${id}`),
  sendMessage: (type, id, body) => http.post(`/me/requests/${type}/${id}/messages`, { body }),
  claim: (ref, phone) => http.post('/me/claim', { ref, phone }),
};

export const studio = {
  requests: () => http.get('/admin/requests'),
  request: (type, id) => http.get(`/admin/requests/${type}/${id}`),
  update: (type, id, patch) => http.patch(`/admin/requests/${type}/${id}`, patch),
  remove: (type, id) => http.delete(`/admin/requests/${type}/${id}`),
  sendMessage: (type, id, body) => http.post(`/admin/requests/${type}/${id}/messages`, { body }),
  uploadPhotos: (type, id, formData) => http.post(`/admin/requests/${type}/${id}/attachments`, formData),
  deletePhoto: (attachmentId) => http.delete(`/admin/attachments/${attachmentId}`),

  blockedDays: () => http.get('/admin/blocked-days'),
  blockDay: (day, note) => http.post('/admin/blocked-days', { day, note }),
  unblockDay: (day) => http.delete(`/admin/blocked-days/${day}`),

  works: () => http.get('/admin/works'),
  addWork: (formData) => http.post('/admin/works', formData),
  updateWork: (id, patch) => http.patch(`/admin/works/${id}`, patch),
  deleteWork: (id) => http.delete(`/admin/works/${id}`),
  reorderWorks: (ids) => http.post('/admin/works/reorder', { ids }),
};
