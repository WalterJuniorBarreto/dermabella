import api from '../api/axios';
import type { LoginRequest, User, ResetPasswordRequest, ForgotPasswordRequest } from '../types/auth.types';

export const authService = {
    
    login: async (credentials: LoginRequest): Promise<User> => {
        const response = await api.post<User>('/auth/login', credentials);
        return response.data;
    },
    forgotPassword: async (data: ForgotPasswordRequest): Promise<void> => {
        await api.post('/auth/forgot-password', data);
    },
    resetPassword: async (data: ResetPasswordRequest): Promise<void> => {
        await api.post('/auth/reset-password', data);
    },
    verifyToken: async (token: string): Promise<void> => {
        await api.post('/auth/verify-token', { token });
    },

    logout: async (): Promise<void> => {
        await api.post('/auth/logout');
    },

};