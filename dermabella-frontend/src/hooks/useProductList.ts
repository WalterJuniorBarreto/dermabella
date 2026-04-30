import { useState, useEffect, useCallback } from 'react';
import { productService } from '../services/product.service';
import type { ProductResponse } from '../types/product.types';

export const useProductList = () => {
    const [products, setProducts] = useState<ProductResponse[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    const fetchAllProducts = useCallback(async () => {
        setLoading(true);
        try {
            const data = await productService.getAllProducts(0, 1000);
            setProducts(data.content);
        } catch (error) {
            console.error("Error cargando catálogo de productos", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAllProducts();
    }, [fetchAllProducts]);

    return { products, loading, refreshProducts: fetchAllProducts };
};