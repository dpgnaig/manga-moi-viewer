import axios from 'axios';
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL, // 🔁 Replace with real URL
    timeout: 10 * 60 * 1000,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('token');

        // Ensure headers is defined
        config.headers = config.headers ?? {};

        config.headers['Authorization'] = token ? `Bearer ${token}` : '';

        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response: AxiosResponse) => {
        return response
    },
    (error) => {
        console.error('API error:', error);
        return Promise.reject(error);
    }
);


export default api;
