import type { ReactNode } from 'react';

export interface LoginRequest {
    email: string;
    password: string;
}

export interface User {
    name: string;
    email: string;
    role: string;
}

export interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (credentials: LoginRequest) => Promise<boolean>; 
    logout: () => Promise<void>;
}

export interface AuthProviderProps {
    children: ReactNode;
}
export interface ForgotPasswordRequest {
    email: string;
}
export interface ResetPasswordRequest {
    token: string;
    newPassword: string;
    confirmPassword: string; 
}