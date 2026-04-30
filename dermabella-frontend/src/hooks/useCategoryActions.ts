import { useState } from 'react';
import { categoryService } from '../services/category.service';
import type { CategoryCreateRequest, CategoryUpdateRequest } from '../types/category.types';
import axios from 'axios';

export const useCategoryActions = (onSuccess: () => void) => {
    const [actionLoading, setActionLoading] = useState<boolean>(false);
    const [actionError, setActionError] = useState<string | null>(null);

    const handleAxiosError = (error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.data) {
            const data = error.response.data;
            if (data.invalid_fields) {
                const firstError = Object.values(data.invalid_fields)[0] as string;
                setActionError(firstError);
            } else if (data.detail) {
                setActionError(data.detail); 
            } else {
                setActionError('Error de servidor al procesar la categoría.');
            }
        } else {
            setActionError('Ocurrió un error de conexión inesperado.');
        }
    };

    const handleCreate = async (data: CategoryCreateRequest) => {
        setActionLoading(true);
        setActionError(null);
        try {
            await categoryService.createCategory(data);
            onSuccess(); 
            window.dispatchEvent(new Event('categoriesUpdated'));
            return true;
        } catch (error) {
            handleAxiosError(error);
            return false;
        } finally {
            setActionLoading(false);
        }
    };

    const handleUpdate = async (id: number, data: CategoryUpdateRequest) => {
        setActionLoading(true);
        setActionError(null);
        try {
            await categoryService.updateCategory(id, data);
            onSuccess();
            return true;
        } catch (error) {
            handleAxiosError(error);
            return false;
        } finally {
            setActionLoading(false);
        }
    };

    const handleSoftDelete = async (id: number) => {
        setActionLoading(true);
        try {
            await categoryService.softDeleteCategory(id);
            onSuccess();
            return true;
        } catch (error) {
            handleAxiosError(error);
            return false;
        } finally {
            setActionLoading(false);
        }
    };

    const handleHardDelete = async (id: number) => {
        setActionLoading(true);
        try {
            await categoryService.hardDeleteCategory(id);
            onSuccess();
            return true;
        } catch (error) {
            handleAxiosError(error);
            return false;
        } finally {
            setActionLoading(false);
        }
    };

    return { 
        handleCreate, 
        handleUpdate, 
        handleSoftDelete, 
        handleHardDelete, 
        actionLoading, 
        actionError, 
        setActionError 
    };
};