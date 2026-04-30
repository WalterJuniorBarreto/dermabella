package com.inventario.DermaBella.services.impl;


import com.inventario.DermaBella.dto.CreateSalonServiceRequest;
import com.inventario.DermaBella.dto.RecipeItemRequest;
import com.inventario.DermaBella.dto.SalonServiceResponse;
import com.inventario.DermaBella.dto.ServiceRecipeItemResponse;
import com.inventario.DermaBella.entities.Product;
import com.inventario.DermaBella.entities.SalonService;
import com.inventario.DermaBella.entities.ServiceCategory;
import com.inventario.DermaBella.entities.ServiceRecipeItem;
import com.inventario.DermaBella.exceptions.ResourceNotFoundException;
import com.inventario.DermaBella.repositories.ProductRepository;
import com.inventario.DermaBella.repositories.SalonServiceRepository;
import com.inventario.DermaBella.repositories.ServiceCategoryRepository;
import com.inventario.DermaBella.services.SalonServiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SalonServiceServiceImpl implements SalonServiceService {

    private final SalonServiceRepository salonServiceRepository;
    private final ServiceCategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    @Override
    @Transactional
    public void createService(CreateSalonServiceRequest request) {
        ServiceCategory category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada"));

        SalonService salonService = SalonService.builder()
                .name(request.name().trim())
                .description(request.description())
                .category(category)
                .build();

        for (RecipeItemRequest itemReq : request.recipeItems()) {
            Product product = productRepository.findById(itemReq.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado en inventario"));

            ServiceRecipeItem recipeItem = ServiceRecipeItem.builder()
                    .product(product)
                    .defaultQuantity(itemReq.defaultQuantity())
                    .build();

            salonService.addRecipeItem(recipeItem);
        }

        salonServiceRepository.save(salonService);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SalonServiceResponse> getCatalog(Long categoryId, String searchTerm, Pageable pageable) {
        String search = (searchTerm != null) ? searchTerm : "";

        return salonServiceRepository.searchWithFilters(categoryId, search, pageable)
                .map(s -> new SalonServiceResponse(
                        s.getId(),
                        s.getName(),
                        s.getDescription(),
                        s.getCategory().getId(),
                        s.getCategory().getName(),
                        s.getRecipeItems().stream().map(r -> new ServiceRecipeItemResponse(
                                r.getId(),
                                r.getProduct().getId(),
                                r.getProduct().getName(),
                                r.getDefaultQuantity(),
                                r.getProduct().getStock()
                        )).toList(),
                        s.getIsActive()
                ));
    }

    @Override
    @Transactional
    public void updateService(Long id, CreateSalonServiceRequest request) {
        SalonService salonService = salonServiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado"));

        ServiceCategory category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada"));

        salonService.setName(request.name().trim());
        salonService.setDescription(request.description());
        salonService.setCategory(category);

        salonService.getRecipeItems().clear();

        for (RecipeItemRequest itemReq : request.recipeItems()) {
            Product product = productRepository.findById(itemReq.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado en inventario"));

            ServiceRecipeItem recipeItem = ServiceRecipeItem.builder()
                    .product(product)
                    .defaultQuantity(itemReq.defaultQuantity())
                    .build();

            salonService.addRecipeItem(recipeItem);
        }

        salonServiceRepository.save(salonService);
    }

    @Override
    @Transactional
    public void toggleServiceStatus(Long id) {
        SalonService salonService = salonServiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado"));
        salonService.setIsActive(!salonService.getIsActive());
        salonServiceRepository.save(salonService);
    }
}