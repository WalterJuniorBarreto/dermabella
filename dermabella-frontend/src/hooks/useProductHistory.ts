import { useState, useCallback } from 'react';
import { inventoryService } from '../services/inventory.service';
import type { TransactionResponse } from '../types/inventory.types';

export const useProductHistory = () => {
    const [history, setHistory] = useState<TransactionResponse[]>([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [historyError, setHistoryError] = useState<string | null>(null);
    const [historyCurrentPage, setHistoryCurrentPage] = useState(0);
    const [historyTotalPages, setHistoryTotalPages] = useState(0);

    const fetchHistory = useCallback(async (productId: number, page: number = 0) => {
        try {
            setLoadingHistory(true);
            setHistoryError(null);
            
            const response = await inventoryService.getProductHistory(productId, page, 10);
            
            setHistory(response.content);
            setHistoryCurrentPage(response.number || 0);
            setHistoryTotalPages(response.totalPages || 0);
        } catch (error: unknown) {
            console.error("Error al cargar auditoría:", error);
            setHistoryError("No se pudo cargar el historial del producto.");
        } finally {
            setLoadingHistory(false);
        }
    }, []); 

    const clearHistory = useCallback(() => {
        setHistory([]);
        setHistoryCurrentPage(0);
        setHistoryTotalPages(0);
        setHistoryError(null);
    }, []);

    return { 
        history, 
        loadingHistory, 
        historyError, 
        historyCurrentPage, 
        historyTotalPages, 
        fetchHistory, 
        clearHistory 
    };
};