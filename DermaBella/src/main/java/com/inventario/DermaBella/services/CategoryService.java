package com.inventario.DermaBella.services;

import com.inventario.DermaBella.dto.CategoryCreateRequest;
import com.inventario.DermaBella.dto.CategoryResponse;
import com.inventario.DermaBella.dto.CategoryUpdateRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface CategoryService {
    Page<CategoryResponse> getAllCategories(String searchTerm, Pageable pageable);
    CategoryResponse getCategoryById(Long id);
    CategoryResponse createCategory(CategoryCreateRequest request);
    CategoryResponse updateCategory(Long id, CategoryUpdateRequest request);
    void softDeleteCategory(Long id);
    void hardDeleteCategory(Long id);

}
