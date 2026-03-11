import axios from 'axios';

// The base endpoint will be proxy via vite, mapped to the node server config
const api = axios.create({
    baseURL: '/api'
});

// Request Interceptor: Attach the JWT token securely to any outgoing API calls
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor: Handle global 401s (token expired/invalid) to trigger auto-logout
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response && error.response.status === 401) {
            // Trigger an auto-logout if token defaults/expires
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            // Can optionally redirect directly by mutating window.location.href or throwing a specific error structure.
        }
        return Promise.reject(error);
    }
);

export default api;
