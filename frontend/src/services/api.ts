import axios from 'axios';

const API_URL = 'http://localhost:8080';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false, // you are using JWT, not cookies
});

// =============================
//  REQUEST INTERCEPTOR
// =============================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// =============================
//  RESPONSE INTERCEPTOR (401)
// =============================
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If token expired / invalid → logout
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

// =============================
//  API SERVICES
// =============================
export const authService = {
  register: async (username: string, password: string, mpin: string, mobileNo: string) => {
    return api.post('/register', { username, password, mpin, mobileNo });
  },

  login: async (username: string, password: string) => {
    return api.post('/login', { username, password });
  },

  getUsername: async () => {
    // Backend returns plain string username
    return api.get('/username');
  },
};

export const walletService = {
  getBalance: () => api.get('/balance'),

  verifyReceiver: (id: string) =>
    api.post('/verifyReceiver', { id }),

  sendMoney: (payload: { sender: string; receiver: string; mpin: string; amount: number }) =>
    api.post('/send', payload),

  addMoney: (amount: number) =>
    api.post('/addMoney', { amount }),

  getTransactions: () =>
    api.get('/transactions'),
};

export default api;
