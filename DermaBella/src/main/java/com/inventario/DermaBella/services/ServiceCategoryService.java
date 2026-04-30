package com.inventario.DermaBella.services;

import com.inventario.DermaBella.dto.ServiceCategoryRequest;
import com.inventario.DermaBella.dto.ServiceCategoryResponse;

import java.util.List;

public interface ServiceCategoryService {
    List<ServiceCategoryResponse> getAllCategories();
    ServiceCategoryResponse createCategory(ServiceCategoryRequest request);
    ServiceCategoryResponse updateCategory(Long id, ServiceCategoryRequest request);
    void toggleCategoryStatus(Long id);
}