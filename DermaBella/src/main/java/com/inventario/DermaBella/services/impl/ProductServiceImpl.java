package com.inventario.DermaBella.services.impl;


import com.inventario.DermaBella.dto.ProductCreateRequest;
import com.inventario.DermaBella.dto.ProductResponse;
import com.inventario.DermaBella.dto.ProductUpdateRequest;
import com.inventario.DermaBella.entities.Category;
import com.inventario.DermaBella.entities.Product;
import com.inventario.DermaBella.exceptions.DuplicateResourceException;
import com.inventario.DermaBella.exceptions.ResourceNotFoundException;
import com.inventario.DermaBella.mapper.ProductMapper;
import com.inventario.DermaBella.repositories.CategoryRepository;
import com.inventario.DermaBella.repositories.ProductRepository;
import com.inventario.DermaBella.services.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductMapper productMapper;

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getAllProducts(String searchTerm, Pageable pageable) {
        if (searchTerm == null || searchTerm.trim().isEmpty()) {
            return productRepository.findAll(pageable)
                    .map(productMapper::toResponse);
        }

        return productRepository.searchProducts(searchTerm.trim(), pageable)
                .map(productMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado con ID: " + id));
        return productMapper.toResponse(product);
    }

    @Override
    @Transactional
    public ProductResponse createProduct(ProductCreateRequest request) {
        String cleanName = request.name().trim();

        if (productRepository.existsByNameIgnoreCaseAndIsActiveTrue(cleanName)) {
            throw new DuplicateResourceException("Ya existe un producto ACTIVO con el nombre: " + cleanName);
        }

        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("La categoría asignada no existe"));

        Product product = productMapper.toEntity(request);
        product.setName(cleanName);
        product.setCategory(category);
        product.setIsActive(true);

        if (request.stock() != null && request.stock() > 0) {
            if (request.expirationDate() == null) {
                throw new IllegalArgumentException("La fecha de vencimiento es obligatoria si el stock inicial es mayor a 0");
            }

            com.inventario.DermaBella.entities.ProductBatch initialBatch = com.inventario.DermaBella.entities.ProductBatch.builder()
                    .initialQuantity(request.stock())
                    .currentQuantity(request.stock())
                    .expirationDate(request.expirationDate())
                    .build();

            product.addBatch(initialBatch);
        }

        Product savedProduct = productRepository.save(product);
        return productMapper.toResponse(savedProduct); // ¡Aquí el Mapper ya incluirá la fecha de vencimiento automáticamente!
    }
    @Override
    @Transactional
    public ProductResponse updateProduct(Long id, ProductUpdateRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado con ID: " + id));

        String cleanName = request.name().trim();

        if (productRepository.existsByNameIgnoreCaseAndIdNotAndIsActiveTrue(cleanName, id)) {
            throw new DuplicateResourceException("El nombre ya está en uso por otro producto activo");
        }

        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("La categoría asignada no existe"));

        productMapper.updateEntityFromRequest(request, product);
        product.setName(cleanName);
        product.setCategory(category);

        Product updatedProduct = productRepository.save(product);
        return productMapper.toResponse(updatedProduct);
    }

    @Override
    @Transactional
    public void softDeleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado con ID: " + id));

        product.setIsActive(false);
        productRepository.save(product);
    }

    @Override
    @Transactional
    public void hardDeleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Producto no encontrado con ID: " + id);
        }
        productRepository.deleteById(id);
    }
}