import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// Add token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ottran_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const login = (username: string, password: string) =>
  api.post('/auth/login', new URLSearchParams({ username, password }), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

export const register = (data: { username: string; email: string; password: string; role_id?: number }) =>
  api.post('/auth/register', data);

// Cameras
export const getCameras = () => api.get('/cameras/');
export const createCamera = (data: { name: string; location: string; url: string; camera_type: string }) =>
  api.post('/cameras/', data);
export const updateCamera = (id: number, data: Record<string, unknown>) => api.put(`/cameras/${id}`, data);
export const deleteCamera = (id: number) => api.delete(`/cameras/${id}`);

// Alerts
export const getAlerts = (status?: string) =>
  api.get('/alerts/', { params: status ? { status } : {} });
export const updateAlertStatus = (id: number, status: string) =>
  api.put(`/alerts/${id}/status`, { status });

// Reports
export const getReportSummary = () => api.get('/reports/summary');
export const downloadAlertsCsv = (days: number = 7) =>
  api.get(`/reports/alerts/csv`, { params: { days }, responseType: 'blob' });
export const getAlertsByDay = (days: number = 7) =>
  api.get('/reports/alerts-by-day', { params: { days } });
export const getAlertsBySeverity = () =>
  api.get('/reports/alerts-by-severity');

// Crowd Analytics
export const getCrowdSummary = () => api.get('/crowd/summary');
export const getCrowdZones = () => api.get('/crowd/zones');
export const createCrowdZone = (data: {
  camera_id: number; zone_name: string; person_count: number; density_level: string; max_capacity?: number;
}) => api.post('/crowd/zones', data);

// Risk Assessment
export const getCurrentRisk = () => api.get('/risk/current');

export default api;
