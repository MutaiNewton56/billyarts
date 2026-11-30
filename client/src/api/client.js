// One axios instance for the whole app. Requests go to /api (proxied to the server in dev).
import axios from 'axios';

export const http = axios.create({ baseURL: '/api', withCredentials: true });

/** Error with the server's message and per-field errors ({ email: '…' }). */
export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

http.interceptors.response.use(
  (res) => res.data?.data ?? res.data,
  (err) => {
    const body = err.response?.data;
    const status = err.response?.status ?? 0;
    const message = body?.message || (status ? 'Something went wrong. Please try again.' : 'Can’t reach the server. Check your connection.');
    return Promise.reject(new ApiError(message, status, body?.errors || {}));
  },
);
