package com.stayhe.api.mapper;

import com.stayhe.api.dto.CategoryResponse;
import com.stayhe.api.model.Category;
import org.springframework.stereotype.Component;

@Component
public class CategoryMapper {

    public CategoryResponse toResponse(Category category) {
        return new CategoryResponse(
                category.getId() != null ? String.valueOf(category.getId()) : null,
                category.getName(),
                category.getSlug(),
                category.getDescription(),
                category.getImageUrl(),
                category.isActive()
        );
    }
}
