import { useState, useEffect, useCallback } from 'react';
import { categoryService } from '../services/category.service';
import type { CategoryResponse } from '../types/category.types';

export const useCategoryList = () => {
    const [categories, setCategories] = useState<CategoryResponse[]>([]);

    const fetchAllCategories = useCallback(async () => {
        try {
            const data = await categoryService.getAllCategories(0, 1000);
            
            const activeCategories = data.content.filter(cat => cat.isActive);
            setCategories(activeCategories);
        } catch (error) {
            console.error("Error cargando lista de categorías", error);
        } 
    }, []); 

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchAllCategories();

        window.addEventListener('categoriesUpdated', fetchAllCategories);
        return () => window.removeEventListener('categoriesUpdated', fetchAllCategories);
    }, [fetchAllCategories]);

    return { categories, refreshCategories: fetchAllCategories };
};