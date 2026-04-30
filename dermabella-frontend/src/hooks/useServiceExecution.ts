import { useState, useEffect, useCallback } from 'react';
import { salonService } from '../services/salon.service';
import type { SalonServiceResponse, ServiceExecutionRequest } from '../types/salon.types';
import axios from 'axios';

export const useServiceExecution = (onSuccessCallback: () => void) => {
    const [catalog, setCatalog] = useState<SalonServiceResponse[]>([]);
    const [loadingCatalog, setLoadingCatalog] = useState<boolean>(true);
    
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    useEffect(() => {
        const fetchCatalog = async () => {
            try {
                const data = await salonService.getCatalog(0, 100);
                
                setCatalog(data.content);
            } catch (error) {
                console.error("Error al cargar el catálogo de servicios", error);
            } finally {
                setLoadingCatalog(false);
            }
        };
        fetchCatalog();
    }, []);

    const submitExecution = useCallback(async (data: ServiceExecutionRequest) => {
        setIsSaving(true);
        setSaveError(null);
        try {
            await salonService.registerExecution(data);
            onSuccessCallback(); 
            return true;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.data) {
                setSaveError(error.response.data.detail || 'Error al guardar el servicio y descontar inventario.');
            } else {
                setSaveError('Error de conexión con el servidor.');
            }
            return false;
        } finally {
            setIsSaving(false);
        }
    }, [onSuccessCallback]);

    return { catalog, loadingCatalog, submitExecution, isSaving, saveError, setSaveError };
};