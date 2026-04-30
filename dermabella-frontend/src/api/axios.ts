import axios, { type AxiosError, type AxiosResponse } from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    withCredentials: true 
});


api.interceptors.response.use(
    (response: AxiosResponse) => {
        return response;
    },
    (error: AxiosError) => {
        if (error.response) {
            const status = error.response.status;

            if (status === 401 || status === 403) {
                console.warn('Sesión expirada, inválida o sin permisos. Protegiendo la aplicación...');
            
                if (typeof window !== 'undefined') {
                    localStorage.removeItem('user'); 
                    
                    if (window.location.pathname !== '/login') {
                        window.location.replace('/login'); 
                    }
                }
            }
        }
        
        return Promise.reject(error);
    }
);

export default api;