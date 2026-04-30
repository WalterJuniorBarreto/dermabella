import { useState, useEffect, useCallback } from 'react';
import { salonService } from '../services/salon.service';
import type { SalonServiceResponse, CreateSalonServiceRequest, ServiceCategoryResponse } from '../types/salon.types';

export const useSalonCatalog = () => {
    const [services, setServices] = useState<SalonServiceResponse[]>([]);
    const [categories, setCategories] = useState<ServiceCategoryResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null);

    const fetchCategories = useCallback(async () => {
        try { const data = await salonService.getCategories(); setCategories(data); } 
        catch (error) { console.error("Error cargando categorías de servicios", error); }
    }, []);

    const fetchServices = useCallback(async () => {
        setLoading(true);
        try {
            const data = await salonService.getCatalog(currentPage, 30, activeCategoryId || undefined, searchTerm);
            setServices(data.content);
            setTotalPages(data.totalPages);
        } catch (error) {
            console.error("Error cargando el catálogo", error);
        } finally {
            setLoading(false);
        }
    }, [currentPage, activeCategoryId, searchTerm]);

    useEffect(() => { fetchCategories(); }, [fetchCategories]);
    useEffect(() => { fetchServices(); }, [fetchServices]);

    const handleCreate = async (data: CreateSalonServiceRequest) => {
        setActionLoading(true);
        try {
            await salonService.createSalonService(data);
            fetchServices();
            return true;
        } catch (error) {
            console.error(error);
            return false;
        } finally {
            setActionLoading(false);
        }
    };

    return {
        services, categories, loading, actionLoading,
        currentPage, totalPages, setCurrentPage,
        searchTerm, setSearchTerm, activeCategoryId, setActiveCategoryId,
        handleCreate,
        fetchServices 
    };
};