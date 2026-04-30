package com.inventario.DermaBella.services;


import com.inventario.DermaBella.dto.ProductCreateRequest;
import com.inventario.DermaBella.dto.ProductResponse;
import com.inventario.DermaBella.dto.ProductUpdateRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ProductService {

    Page<ProductResponse> getAllProducts(String searchTerm, Pageable pageable);

    ProductResponse getProductById(Long id);

    ProductResponse createProduct(ProductCreateRequest request);

    ProductResponse updateProduct(Long id, ProductUpdateRequest request);

    void softDeleteProduct(Long id);

    void hardDeleteProduct(Long id);
}