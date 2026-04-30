import { useState, useEffect, useCallback } from 'react';
import { productService } from '../services/product.service';
import type { ProductResponse } from '../types/product.types';

export const useProducts = () => {
    const [products, setProducts] = useState<ProductResponse[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const [currentPage, setCurrentPage] = useState<number>(0);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [totalElements, setTotalElements] = useState<number>(0);
    const [searchTerm, setSearchTerm] = useState<string>('');
    
    const pageSize = 30;

    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            
            const data = await productService.getAllProducts(currentPage, pageSize, searchTerm);
            
            setProducts(data.content);
            setTotalPages(data.totalPages);
            setTotalElements(data.totalElements);
        } catch {
            setError('Error al cargar los productos');
        } finally {
            setLoading(false);
        }
    }, [currentPage, searchTerm]);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchProducts();
        }, 300);
        return () => clearTimeout(delayDebounceFn);
    }, [fetchProducts]);

    const goToPage = (page: number) => {
        setCurrentPage(page);
    };

    const handleSearch = (term: string) => {
        setSearchTerm(term);
        setCurrentPage(0); 
    };

    const refreshProducts = () => {
        fetchProducts();
    };

    return { 
        products, loading, error, currentPage, totalPages, totalElements, 
        goToPage, refreshProducts, searchTerm, handleSearch 
    };
};