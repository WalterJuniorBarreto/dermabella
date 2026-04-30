import api from '../api/axios'; 
import type { 
    CategoryResponse, 
    CategoryCreateRequest, 
    CategoryUpdateRequest, 
    PageResponse 
} from '../types/category.types';

export const categoryService = {
    
    getAllCategories: async (page: number = 0, size: number = 20, searchTerm: string = ''): Promise<PageResponse<CategoryResponse>> => {
        let url = `/categories?page=${page}&size=${size}`;
        if (searchTerm) {
            url += `&searchTerm=${encodeURIComponent(searchTerm)}`;
        }
        const response = await api.get<PageResponse<CategoryResponse>>(url);
        return response.data;
    },

    getCategoryById: async (id: number): Promise<CategoryResponse> => {
        const response = await api.get<CategoryResponse>(`/categories/${id}`);
        return response.data;
    },

    createCategory: async (data: CategoryCreateRequest): Promise<CategoryResponse> => {
        const response = await api.post<CategoryResponse>('/categories', data);
        return response.data;
    },

    updateCategory: async (id: number, data: CategoryUpdateRequest): Promise<CategoryResponse> => {
        const response = await api.put<CategoryResponse>(`/categories/${id}`, data);
        return response.data;
    },

    softDeleteCategory: async (id: number): Promise<void> => {
        await api.delete(`/categories/${id}`);
    },

    hardDeleteCategory: async (id: number): Promise<void> => {
        await api.delete(`/categories/${id}/hard`);
    }
};