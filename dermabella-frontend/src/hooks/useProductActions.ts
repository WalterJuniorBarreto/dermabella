import { useState } from 'react';
import { productService } from '../services/product.service';
import type { ProductCreateRequest, ProductUpdateRequest } from '../types/product.types';
import axios from 'axios';

export const useProductActions = (onSuccess: () => void) => {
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
                setActionError('Error de servidor al procesar el producto.');
            }
        } else {
            setActionError('Ocurrió un error de conexión inesperado.');
        }
    };

    const handleCreate = async (data: ProductCreateRequest) => {
        setActionLoading(true); setActionError(null);
        try {
            await productService.createProduct(data);
            onSuccess(); return true;
        } catch (error) {
            handleAxiosError(error); return false;
        } finally {
            setActionLoading(false);
        }
    };

    const handleUpdate = async (id: number, data: ProductUpdateRequest) => {
        setActionLoading(true); setActionError(null);
        try {
            await productService.updateProduct(id, data);
            onSuccess(); return true;
        } catch (error) {
            handleAxiosError(error); return false;
        } finally {
            setActionLoading(false);
        }
    };

    const handleSoftDelete = async (id: number) => {
        setActionLoading(true); setActionError(null);
        try {
            await productService.softDeleteProduct(id);
            onSuccess(); return true;
        } catch (error) {
            handleAxiosError(error); return false;
        } finally {
            setActionLoading(false);
        }
    };

    const handleHardDelete = async (id: number) => {
        setActionLoading(true); setActionError(null);
        try {
            await productService.hardDeleteProduct(id);
            onSuccess(); return true;
        } catch (error) {
            handleAxiosError(error); return false;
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