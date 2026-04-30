package com.inventario.DermaBella.services.impl;



import com.inventario.DermaBella.dto.CategoryCreateRequest;
import com.inventario.DermaBella.dto.CategoryResponse;
import com.inventario.DermaBella.dto.CategoryUpdateRequest;
import com.inventario.DermaBella.entities.Category;
import com.inventario.DermaBella.mapper.CategoryMapper;
import com.inventario.DermaBella.repositories.CategoryRepository;
import com.inventario.DermaBella.services.CategoryService;
import com.inventario.DermaBella.exceptions.ResourceNotFoundException;
import com.inventario.DermaBella.exceptions.DuplicateResourceException;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;

    @Override
    @Transactional(readOnly = true)
    public Page<CategoryResponse> getAllCategories(String searchTerm, Pageable pageable) {
        if (searchTerm == null || searchTerm.trim().isEmpty()) {
            return categoryRepository.findAll(pageable)
                    .map(categoryMapper::toResponse);
        }

        return categoryRepository.searchCategories(searchTerm.trim(), pageable)
                .map(categoryMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponse getCategoryById(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada con ID: " + id));
        return categoryMapper.toResponse(category);
    }

    @Override
    @Transactional

    public CategoryResponse createCategory(CategoryCreateRequest request) {
        String cleanName = request.name().trim();

        if (categoryRepository.existsByNameIgnoreCase(cleanName)) {
            throw new DuplicateResourceException("Ya existe una categoría con el nombre: " + cleanName);
        }

        Category category = categoryMapper.toEntity(request);
        category.setName(cleanName);
        category.setIsActive(true);


        String generatedCode = "CAT-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        category.setCategoryCode(generatedCode);

        Category savedCategory = categoryRepository.save(category);
        return categoryMapper.toResponse(savedCategory);
    }

    @Override
    @Transactional
    public CategoryResponse updateCategory(Long id, CategoryUpdateRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada con ID: " + id));

        String cleanName = request.name().trim();

        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(cleanName, id)) {
            throw new DuplicateResourceException("El nombre ya está en uso por otra categoría");
        }

        categoryMapper.updateEntityFromRequest(request, category);
        category.setName(cleanName);

        Category updatedCategory = categoryRepository.save(category);
        return categoryMapper.toResponse(updatedCategory);
    }

    @Override
    @Transactional
    public void softDeleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada con ID: " + id));

        category.setIsActive(false);
        categoryRepository.save(category);
    }

    @Override
    @Transactional
    public void hardDeleteCategory(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Categoría no encontrada con ID: " + id);
        }
        categoryRepository.deleteById(id);
    }
}