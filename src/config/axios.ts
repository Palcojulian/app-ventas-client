import axios from "axios";
import { destroyData, getData } from "../utils/storage";

export const Api = axios.create({
    baseURL: import.meta.env.VITE_APP_API_URL,
    headers: {
        Authorization: `Bearer ${getData('token-user')}`
    }
})

Api.interceptors.request.use(
    (config) => {
        config.baseURL = import.meta.env.VITE_APP_API_URL;
        const token = getData('token-user');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

/**
 * Sesión vencida o revocada (por ejemplo, tras un cambio de contraseña): volver al login.
 */
Api.interceptors.response.use(
    (response) => response,
    (error) => {
        const habiaSesion = !!getData('token-user');

        if (axios.isAxiosError(error) && error.response?.status === 401 && habiaSesion) {
            destroyData('auth-user');
            destroyData('token-user');
            window.location.replace('/login');
        }

        return Promise.reject(error);
    }
);
