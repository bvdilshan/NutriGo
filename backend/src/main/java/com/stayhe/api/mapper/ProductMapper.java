package com.stayhe.api.mapper;

import com.stayhe.api.dto.NutritionSummaryDto;
import com.stayhe.api.dto.ProductResponse;
import com.stayhe.api.model.Category;
import com.stayhe.api.model.NutritionSummary;
import com.stayhe.api.model.Product;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
public class ProductMapper {

    public NutritionSummary toNutritionModel(NutritionSummaryDto dto) {
        if (dto == null) {
            return null;
        }
        return NutritionSummary.builder()
                .calories(dto.calories())
                .protein(dto.protein())
                .carbs(dto.carbs())
                .fat(dto.fat())
                .fiber(dto.fiber())
                .servingSize(dto.servingSize())
                .summary(dto.summary())
                .build();
    }

    public NutritionSummaryDto toNutritionDto(NutritionSummary model) {
        if (model == null) {
            return null;
        }
        return new NutritionSummaryDto(
                model.getCalories(),
                model.getProtein(),
                model.getCarbs(),
                model.getFat(),
                model.getFiber(),
                model.getServingSize(),
                model.getSummary()
        );
    }

    public ProductResponse toResponse(Product product) {
        Category category = product.getCategory();
        return toResponse(product, category != null ? category.getName() : null);
    }

    public ProductResponse toResponse(Product product, String categoryName) {
        Category category = product.getCategory();
        String categoryId = category != null && category.getId() != null
                ? String.valueOf(category.getId())
                : null;
        String resolvedCategoryName = categoryName != null
                ? categoryName
                : (category != null ? category.getName() : null);

        Map<String, String> info = product.getAdditionalInfo() != null
                ? new LinkedHashMap<>(product.getAdditionalInfo())
                : Collections.emptyMap();
        List<String> tags = product.getTags() != null
                ? List.copyOf(product.getTags())
                : Collections.emptyList();
        List<String> imageUrls = product.getImageUrls() != null
                ? List.copyOf(product.getImageUrls())
                : Collections.emptyList();

        return new ProductResponse(
                product.getId() != null ? String.valueOf(product.getId()) : null,
                product.getTitle(),
                product.getSku(),
                product.getDescription(),
                info,
                toNutritionDto(product.getNutritionSummary()),
                product.getPrice(),
                product.getOriginalPrice(),
                product.getDiscountPercent(),
                product.getStockQuantity(),
                product.isInStock(),
                product.getRating(),
                product.getReviewCount(),
                tags,
                categoryId,
                resolvedCategoryName,
                imageUrls,
                product.isFeatured(),
                product.getCreatedAt()
        );
    }
}
