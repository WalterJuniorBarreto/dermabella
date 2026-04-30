package com.inventario.DermaBella.mapper;


import com.inventario.DermaBella.dto.CategoryCreateRequest;
import com.inventario.DermaBella.dto.CategoryResponse;
import com.inventario.DermaBella.dto.CategoryUpdateRequest;
import com.inventario.DermaBella.entities.Category;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface CategoryMapper {

    CategoryResponse toResponse(Category category);


    @Mapping(target = "id", ignore = true)
    @Mapping(target = "isActive", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    Category toEntity(CategoryCreateRequest request);


    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)

    void updateEntityFromRequest(CategoryUpdateRequest request, @MappingTarget Category category);
}