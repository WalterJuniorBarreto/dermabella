package com.inventario.DermaBella.services.impl;


import com.inventario.DermaBella.dto.ServiceCategoryRequest;
import com.inventario.DermaBella.dto.ServiceCategoryResponse;
import com.inventario.DermaBella.entities.ServiceCategory;
import com.inventario.DermaBella.exceptions.ResourceNotFoundException;
import com.inventario.DermaBella.repositories.ServiceCategoryRepository;
import com.inventario.DermaBella.services.ServiceCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceCategoryServiceImpl implements ServiceCategoryService {

    private final ServiceCategoryRepository categoryRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ServiceCategoryResponse> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(c -> new ServiceCategoryResponse(c.getId(), c.getName(), c.getDescription(), c.getIsActive()))
                .toList();
    }

    @Override
    @Transactional
    public ServiceCategoryResponse createCategory(ServiceCategoryRequest request) {
        if (categoryRepository.existsByName(request.name().trim())) {
            throw new IllegalArgumentException("Ya existe una categoría de servicio con ese nombre");
        }

        ServiceCategory category = ServiceCategory.builder()
                .name(request.name().trim())
                .description(request.description())
                .build();

        category = categoryRepository.save(category);
        return new ServiceCategoryResponse(category.getId(), category.getName(), category.getDescription(), category.getIsActive());
    }

    @Override
    @Transactional
    public ServiceCategoryResponse updateCategory(Long id, ServiceCategoryRequest request) {
        ServiceCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada"));

        if (!category.getName().equalsIgnoreCase(request.name().trim()) &&
                categoryRepository.existsByName(request.name().trim())) {
            throw new IllegalArgumentException("Ya existe otra categoría con ese nombre");
        }

        category.setName(request.name().trim());
        category.setDescription(request.description());
        category = categoryRepository.save(category);

        return new ServiceCategoryResponse(category.getId(), category.getName(), category.getDescription(), category.getIsActive());
    }

    @Override
    @Transactional
    public void toggleCategoryStatus(Long id) {
        ServiceCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada"));
        category.setIsActive(!category.getIsActive());
        categoryRepository.save(category);
    }
}