import { useState, useEffect, useCallback } from 'react';
import { inventoryService } from '../services/inventory.service';
import type { DailySummaryResponse } from '../types/inventory.types';

export const useInventorySummary = () => {
    const [summaries, setSummaries] = useState<DailySummaryResponse[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const [quickFilter, setQuickFilter] = useState<string>('ALL');
    const [specificDate, setSpecificDate] = useState<string>('');

    const [currentPage, setCurrentPage] = useState<number>(0);
    const [totalPages, setTotalPages] = useState<number>(0);
    const pageSize = 15; 

    const fetchSummaries = useCallback(async (page: number) => {
        try {
            setLoading(true);
            setError(null);

            let startDate: string | undefined = undefined;
            let endDate: string | undefined = undefined;

            if (specificDate) {
                startDate = specificDate;
                endDate = specificDate;
            } else if (quickFilter !== 'ALL') {
                const today = new Date();
                endDate = today.toISOString().split('T')[0]; 
                const start = new Date();
                
                if (quickFilter === 'LAST_7_DAYS') {
                    start.setDate(today.getDate() - 7);
                } else if (quickFilter === 'LAST_30_DAYS') {
                    start.setDate(today.getDate() - 30);
                } else if (quickFilter === 'THIS_MONTH') {
                    start.setDate(1); 
                }
                startDate = start.toISOString().split('T')[0];
            }

            const data = await inventoryService.getDailySummaries(page, pageSize, startDate, endDate);
            
            setSummaries(data.content);
            setTotalPages(data.totalPages);
            setCurrentPage(data.number);
        } catch {
            setError('Error al cargar el historial de inventario.');
        } finally {
            setLoading(false);
        }
    }, [quickFilter, specificDate]); 

    useEffect(() => {
        fetchSummaries(0); 
    }, [fetchSummaries]);

    const goToPage = (page: number) => {
        if (page >= 0 && page < totalPages) fetchSummaries(page);
    };

    return { 
        summaries, loading, error, currentPage, totalPages, goToPage, 
        refreshSummaries: () => fetchSummaries(currentPage),
        quickFilter, setQuickFilter, 
        specificDate, setSpecificDate
    };
};