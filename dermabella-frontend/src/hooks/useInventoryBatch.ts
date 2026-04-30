import { useState } from 'react';
import { inventoryService } from '../services/inventory.service';
import type { TransactionBatchRequest } from '../types/inventory.types';
import axios from 'axios';

export const useInventoryBatch = (onSuccess: () => void) => {
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    const submitBatch = async (data: TransactionBatchRequest) => {
        setIsSaving(true);
        setSaveError(null);
        try {
            await inventoryService.processBatch(data);
            onSuccess(); 
            return true;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.data) {
                setSaveError(error.response.data.detail || 'Error de validación en el lote de inventario.');
            } else {
                setSaveError('Ocurrió un error de conexión al guardar el inventario.');
            }
            return false;
        } finally {
            setIsSaving(false);
        }
    };

    return { submitBatch, isSaving, saveError, setSaveError };
};