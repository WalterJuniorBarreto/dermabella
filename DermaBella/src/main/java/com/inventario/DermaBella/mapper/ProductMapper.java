package com.inventario.DermaBella.mapper;


import com.inventario.DermaBella.dto.ProductCreateRequest;
import com.inventario.DermaBella.dto.ProductResponse;
import com.inventario.DermaBella.dto.ProductUpdateRequest;
import com.inventario.DermaBella.entities.Product;
import com.inventario.DermaBella.entities.ProductBatch;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import java.time.LocalDate;
import java.util.Comparator;

@Mapper(componentModel = "spring")
public interface ProductMapper {

    @Mapping(source = "category.id", target = "categoryId")
    @Mapping(source = "category.name", target = "categoryName")
    @Mapping(target = "nearestExpirationDate", expression = "java(getNearestDate(product))")
    @Mapping(target = "nearestExpirationQuantity", expression = "java(getNearestQuantity(product))")
    ProductResponse toResponse(Product product);


    @Mapping(target = "id", ignore = true)
    @Mapping(target = "isActive", ignore = true)
    @Mapping(target = "category", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "batches", ignore = true)
    Product toEntity(ProductCreateRequest request);


    @Mapping(target = "id", ignore = true)
    @Mapping(target = "stock", ignore = true)

    @Mapping(target = "category", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "batches", ignore = true)
    void updateEntityFromRequest(ProductUpdateRequest request, @MappingTarget Product product);


    default LocalDate getNearestDate(Product product) {
        if (product.getBatches() == null || product.getBatches().isEmpty()) return null;
        return product.getBatches().stream()
                .filter(b -> b.getCurrentQuantity() != null && b.getCurrentQuantity() > 0)
                .map(ProductBatch::getExpirationDate)
                .min(LocalDate::compareTo)
                .orElse(null);
    }

    default Integer getNearestQuantity(Product product) {
        if (product.getBatches() == null || product.getBatches().isEmpty()) return null;

        java.time.LocalDate twoMonthsFromNow = java.time.LocalDate.now().plusMonths(2);

        int totalExpiringSoon = product.getBatches().stream()
                .filter(b -> b.getCurrentQuantity() != null && b.getCurrentQuantity() > 0)
                .filter(b -> !b.getExpirationDate().isAfter(twoMonthsFromNow))
                .mapToInt(com.inventario.DermaBella.entities.ProductBatch::getCurrentQuantity)
                .sum();

        if (totalExpiringSoon > 0) {
            return totalExpiringSoon;
        }

        return product.getBatches().stream()
                .filter(b -> b.getCurrentQuantity() != null && b.getCurrentQuantity() > 0)
                .min(java.util.Comparator.comparing(com.inventario.DermaBella.entities.ProductBatch::getExpirationDate))
                .map(com.inventario.DermaBella.entities.ProductBatch::getCurrentQuantity)
                .orElse(null);
    }
}
