import { useState } from 'react';
import { userService } from '../services/user.service';
import type { UserUpdateRequest } from '../types/user.types';
import axios from 'axios';

export const useUserActions = (onSuccess: () => void) => {
    const [actionLoading, setActionLoading] = useState(false);
    const [actionError, setActionError] = useState<string | null>(null);

    const handleUpdate = async (id: number, data: UserUpdateRequest) => {
        setActionLoading(true);
        setActionError(null);
        try {
            await userService.updateUser(id, data);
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
            await userService.softDeleteUser(id);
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
            await userService.hardDeleteUser(id);
            onSuccess();
            return true;
        } catch (error) {
            handleAxiosError(error);
            return false;
        } finally {
            setActionLoading(false);
        }
    };

    const handleAxiosError = (error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.data?.detail) {
            setActionError(error.response.data.detail);
        } else {
            setActionError('Ocurrió un error en el servidor.');
        }
    };

    return { handleUpdate, handleSoftDelete, handleHardDelete, actionLoading, actionError, setActionError };
};