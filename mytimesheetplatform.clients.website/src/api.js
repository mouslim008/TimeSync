import axios from 'axios';

const defaultApiBaseUrl = `${window.location.protocol}//${window.location.hostname}:5000/api`;
const stripApiVersion = (value) => value.replace(/\/api\/v1\/?$/i, '/api').replace(/\/v1\/?$/i, '');
const normalizeRequestUrl = (value) => {
    if (!value || typeof value !== 'string') return value;

    try {
        const url = new URL(value);
        url.pathname = url.pathname
            .replace(/\/api\/v1(?=\/|$)/i, '/api')
            .replace(/\/v1(?=\/|$)/i, '');
        return url.toString();
    } catch {
        return value
            .replace(/^\/api\/v1(?=\/|$)/i, '')
            .replace(/^\/v1(?=\/|$)/i, '');
    }
};

const api = axios.create({
    baseURL: stripApiVersion(import.meta.env.VITE_API_BASE_URL || defaultApiBaseUrl),
});

api.interceptors.request.use((config) => {
    config.url = normalizeRequestUrl(config.url);

    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const config = error?.config;
        const url = config?.url || '';
        const normalizedUrl = normalizeRequestUrl(url);

        if (error?.response?.status === 404 && normalizedUrl !== url && !config._retriedWithoutApiVersion) {
            config._retriedWithoutApiVersion = true;
            config.url = normalizedUrl;
            return api(config);
        }

        return Promise.reject(error);
    }
);

export default api;
