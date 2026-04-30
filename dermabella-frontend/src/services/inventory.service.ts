import api from '../api/axios';
import type { 
    TransactionBatchRequest, 
    DailySummaryResponse, 
    TransactionResponse, 
    PageResponse,
    ProductBatchResponse
} from '../types/inventory.types';

export const inventoryService = {
    
    processBatch: async (data: TransactionBatchRequest): Promise<void> => {
        await api.post('/inventory/transactions/batch', data);
    },

    getDailySummaries: async (page: number = 0, size: number = 10, startDate?: string, endDate?: string): Promise<PageResponse<DailySummaryResponse>> => {
        let url = `/inventory/transactions/summary?page=${page}&size=${size}`;
        if (startDate) url += `&startDate=${startDate}`;
        if (endDate) url += `&endDate=${endDate}`;
        
        const response = await api.get<PageResponse<DailySummaryResponse>>(url);
        return response.data;
    },

    getTransactionDetails: async (date: string, page: number = 0, size: number = 10): Promise<PageResponse<TransactionResponse>> => {
        const response = await api.get<PageResponse<TransactionResponse>>(`/inventory/transactions/details?date=${date}&page=${page}&size=${size}`);
        return response.data;
    },
    getProductHistory: async (productId: number, page: number = 0, size: number = 10): Promise<PageResponse<TransactionResponse>> => {
        const response = await api.get<PageResponse<TransactionResponse>>(`/inventory/transactions/product/${productId}?page=${page}&size=${size}`);
        return response.data;
    },
    getProductBatches: async (productId: number): Promise<ProductBatchResponse[]> => {
        const response = await api.get<ProductBatchResponse[]>(`/inventory/transactions/product/${productId}/batches`);
        return response.data;
    },
    updateBatchDate: async (batchId: number, expirationDate: string): Promise<void> => {
        await api.put(`/inventory/transactions/batches/${batchId}`, { expirationDate });
    }
};