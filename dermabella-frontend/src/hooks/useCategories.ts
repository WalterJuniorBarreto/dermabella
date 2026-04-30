import { useState, useEffect, useCallback } from 'react';
import { categoryService } from '../services/category.service';
import type { CategoryResponse } from '../types/category.types';

export const useCategories = () => {
    const [categories, setCategories] = useState<CategoryResponse[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    const [currentPage, setCurrentPage] = useState<number>(0);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [totalElements, setTotalElements] = useState<number>(0);
    const [searchTerm, setSearchTerm] = useState<string>('');

    const fetchCategories = useCallback(async () => {
        try {
            setLoading(true);
            const response = await categoryService.getAllCategories(currentPage, 20, searchTerm);
            
            setCategories(response.content);
            setTotalPages(response.totalPages);
            setTotalElements(response.totalElements);
        } catch (error) {
            console.error("Error cargando categorías:", error);
        } finally {
            setLoading(false);
        }
    }, [currentPage, searchTerm]);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchCategories();
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [fetchCategories]);

    const goToPage = (page: number) => {
        setCurrentPage(page);
    };

    const handleSearch = (term: string) => {
        setSearchTerm(term);
        setCurrentPage(0); 
    };

    return { 
        categories, loading, currentPage, totalPages, totalElements, 
        goToPage, refreshCategories: fetchCategories,
        searchTerm, handleSearch 
    };
};