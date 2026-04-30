
export type Role = 'SUPERADMIN' | 'ADMIN';

export interface UserResponse {
    id: number;
    name: string;
    email: string;
    role: Role;
    isActive: boolean;
    createdAt: string; 
}

export interface UserCreateRequest {
    name: string;
    email: string;
    password?: string; 
    confirmPassword?: string;
    role: Role;
}

export interface UserUpdateRequest {
    name: string;
    email: string;
    role: Role;
    isActive: boolean;
}

export interface Page<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
}