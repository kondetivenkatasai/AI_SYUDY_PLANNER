import axios from 'axios';

const getBaseURL = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (!envUrl) return '/api';
  const cleanUrl = envUrl.replace(/\/+$/, '');
  return cleanUrl.endsWith('/api') ? cleanUrl : `${cleanUrl}/api`;
};

const API = axios.create({
  baseURL: getBaseURL(),
});

// Request interceptor: attach verified JWT Bearer token only when present
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle expired/invalid JWT sessions cleanly
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register') ||
      requestUrl.includes('/auth/google');

    if (error.response && error.response.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  googleLogin: (credential) => API.post('/auth/google', { credential }),
  getMe: () => API.get('/auth/me'),
};

export const subjectsAPI = {
  getAll: () => API.get('/subjects'),
  createSubject: (data) => API.post('/subjects', data),
  updateSubject: (id, data) => API.put(`/subjects/${id}`, data),
  deleteSubject: (id) => API.delete(`/subjects/${id}`),
  createTopic: (data) => API.post('/subjects/topics', data),
  updateTopic: (id, data) => API.put(`/subjects/topics/${id}`, data),
  deleteTopic: (id) => API.delete(`/subjects/topics/${id}`),
};

export const studyPlanAPI = {
  generate: (data) => API.post('/study-plans/generate', data),
  getAllPlans: () => API.get('/study-plans'),
  getSessions: (params) => API.get('/study-plans/sessions', { params }),
  createCustomSession: (data) => API.post('/study-plans/sessions', data),
  updateSessionStatus: (id, data) => API.patch(`/study-plans/sessions/${id}`, data),
};

export const aiTutorAPI = {
  getNotes: (params) => API.get('/ai-tutor/notes', { params }),
  getFlashcards: (params) => API.get('/ai-tutor/flashcards', { params }),
  toggleFlashcard: (id) => API.patch(`/ai-tutor/flashcards/${id}/mastered`),
  generateQuiz: (data) => API.post('/ai-tutor/quiz', data),
  submitQuizAttempt: (data) => API.post('/ai-tutor/quiz/attempt', data),
  getChatHistory: (params) => API.get('/ai-tutor/chat', { params }),
  sendChatMessage: (data) => API.post('/ai-tutor/chat', data),
};

export const analyticsAPI = {
  getDashboard: () => API.get('/analytics/dashboard'),
};

export const settingsAPI = {
  get: () => API.get('/settings'),
  update: (data) => API.put('/settings', data),
};

export default API;
