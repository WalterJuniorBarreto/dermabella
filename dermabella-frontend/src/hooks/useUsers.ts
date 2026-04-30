import { useState, useEffect } from 'react';
import { userService } from '../services/user.service';
import type { UserResponse } from '../types/user.types';
import axios from 'axios';

export const useUsers = () => {
    const [users, setUsers] = useState<UserResponse[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    
    const [currentPage, setCurrentPage] = useState<number>(0);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [totalElements, setTotalElements] = useState<number>(0);

    const fetchUsers = async (page: number) => {
        setLoading(true);
        setErrorMsg(null);
        try {
            const data = await userService.getAllUsers(page, 10); 
            setUsers(data.content);
            setTotalPages(data.totalPages);
            setTotalElements(data.totalElements);
            setCurrentPage(data.number);
        } catch (error: unknown) {
            if (axios.isAxiosError(error) && error.response?.data?.message) {
                setErrorMsg(error.response.data.message);
            } else {
                setErrorMsg("Error al cargar la lista de usuarios.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers(currentPage);
    }, [currentPage]);

    const goToPage = (page: number) => {
        if (page >= 0 && page < totalPages) {
            setCurrentPage(page);
        }
    };

    return { 
        users, loading, errorMsg, 
        currentPage, totalPages, totalElements, 
        goToPage, refreshUsers: () => fetchUsers(currentPage) 
    };
};