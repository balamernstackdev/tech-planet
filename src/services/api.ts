import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/v1', // Make sure this matches your actual backend URL
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add interceptors if needed (e.g., for auth tokens)
api.interceptors.request.use(
  (config) => {
    // const token = localStorage.getItem('token');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => Promise.reject(error)
);

export { api };
export default api;
