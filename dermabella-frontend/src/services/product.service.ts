import api from '../api/axios'; 
import type { 
    ProductResponse, 
    ProductCreateRequest, 
    ProductUpdateRequest, 
    PageResponse 
} from '../types/product.types';

export const productService = {
    

    getAllProducts: async (page: number = 0, size: number = 20, searchTerm: string = ''): Promise<PageResponse<ProductResponse>> => {
        let url = `/products?page=${page}&size=${size}`;
        if (searchTerm) {
            url += `&searchTerm=${encodeURIComponent(searchTerm)}`;
        }
        const response = await api.get<PageResponse<ProductResponse>>(url);
        return response.data;
    },

    getProductById: async (id: number): Promise<ProductResponse> => {
        const response = await api.get<ProductResponse>(`/products/${id}`);
        return response.data;
    },

    createProduct: async (data: ProductCreateRequest): Promise<ProductResponse> => {
        const response = await api.post<ProductResponse>('/products', data);
        return response.data;
    },

    updateProduct: async (id: number, data: ProductUpdateRequest): Promise<ProductResponse> => {
        const response = await api.put<ProductResponse>(`/products/${id}`, data);
        return response.data;
    },

    softDeleteProduct: async (id: number): Promise<void> => {
        await api.delete(`/products/${id}`);
    },

    hardDeleteProduct: async (id: number): Promise<void> => {
        await api.delete(`/products/${id}/hard`);
    }
};