import api from '../api/axios';
import type { 
    SalonServiceResponse, 
    ServiceExecutionRequest, ServiceCategoryResponse, CreateSalonServiceRequest, DailyServiceSummaryResponse, ServiceExecutionResponse
} from '../types/salon.types';
import type { PageResponse } from '../types/inventory.types'; 

export const salonService = {
   

    registerExecution: async (data: ServiceExecutionRequest): Promise<void> => {
        await api.post('/services/executions', data);
    },
    getCategories: async (): Promise<ServiceCategoryResponse[]> => {
        const response = await api.get<ServiceCategoryResponse[]>('/services/categories'); 
        return response.data;
    },

    getCatalog: async (page: number = 0, size: number = 10, categoryId?: number, search?: string): Promise<PageResponse<SalonServiceResponse>> => {
        let url = `/services/catalog?page=${page}&size=${size}`;
        if (categoryId) url += `&categoryId=${categoryId}`;
        if (search) url += `&searchTerm=${search}`;
        const response = await api.get<PageResponse<SalonServiceResponse>>(url);
        return response.data;
    },

    createSalonService: async (data: CreateSalonServiceRequest): Promise<void> => {
        await api.post('/services/catalog', data);
    },
    toggleCategoryStatus: async (id: number): Promise<void> => {
        await api.patch(`/services/categories/${id}/toggle`);
    },
    updateSalonService: async (id: number, data: CreateSalonServiceRequest): Promise<void> => {
        await api.put(`/services/catalog/${id}`, data);
    },

    toggleServiceStatus: async (id: number): Promise<void> => {
        await api.patch(`/services/catalog/${id}/toggle`);
    },
    getExecutionSummaries: async (page: number = 0, size: number = 15, startDate?: string, endDate?: string): Promise<PageResponse<DailyServiceSummaryResponse>> => {
        let url = `/services/executions/summary?page=${page}&size=${size}`;
        if (startDate) url += `&startDate=${startDate}`;
        if (endDate) url += `&endDate=${endDate}`;
        const response = await api.get<PageResponse<DailyServiceSummaryResponse>>(url);
        return response.data;
    },

   
    getExecutionsByDate: async (date: string): Promise<ServiceExecutionResponse[]> => {
        const response = await api.get<ServiceExecutionResponse[]>(`/services/executions/by-date?date=${date}`);
        return response.data;
    }
};