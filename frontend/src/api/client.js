import axios from 'axios';
import { demoRequest } from './demoStore';

export const IS_DEMO_MODE = String(import.meta.env.VITE_DEMO_MODE || 'false') === 'true';
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '');

const axiosInstance = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

export async function ensureCsrfCookie() {
  if (IS_DEMO_MODE) return;
  await axios.get(`${API_BASE_URL}/sanctum/csrf-cookie`, { withCredentials: true });
}

export const api = {
  get: (url, config = {}) =>
    IS_DEMO_MODE ? demoRequest('GET', url, null, config.params || {}) : axiosInstance.get(url, config),

  post: (url, data = null, config = {}) =>
    IS_DEMO_MODE ? demoRequest('POST', url, data, config.params || {}) : axiosInstance.post(url, data, config),

  put: (url, data = null, config = {}) =>
    IS_DEMO_MODE ? demoRequest('PUT', url, data, config.params || {}) : axiosInstance.put(url, data, config),

  delete: (url, config = {}) =>
    IS_DEMO_MODE ? demoRequest('DELETE', url, null, config.params || {}) : axiosInstance.delete(url, config),

  pdfUrl: (prescriptionId) => `${API_BASE_URL}/api/v1/prescriptions/${prescriptionId}/pdf`,
};
