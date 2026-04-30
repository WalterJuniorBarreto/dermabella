import api from '../api/axios';
import type { 
    UserResponse, 
    UserCreateRequest, 
    UserUpdateRequest, 
    Page 
} from '../types/user.types'; 

export const userService = {
    
    getAllUsers: async (page: number = 0, size: number = 10): Promise<Page<UserResponse>> => {
        const response = await api.get<Page<UserResponse>>(`/users?page=${page}&size=${size}`);
        return response.data;
    },

    createUser: async (data: UserCreateRequest): Promise<UserResponse> => {
        const response = await api.post<UserResponse>('/users', data);
        return response.data;
    },

    updateUser: async (id: number, data: UserUpdateRequest): Promise<UserResponse> => {
        const response = await api.put<UserResponse>(`/users/${id}`, data);
        return response.data;
    },

    softDeleteUser: async (id: number): Promise<void> => {
        await api.delete(`/users/${id}`);
    },

    hardDeleteUser: async (id: number): Promise<void> => {
        await api.delete(`/users/${id}/hard`);
    }
    
};