package com.stayhe.api.service;

import com.stayhe.api.dto.CategoryRequest;
import com.stayhe.api.dto.CategoryResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface CategoryService {

    List<CategoryResponse> getPublicCategories();

    List<CategoryResponse> getAllCategories();

    CategoryResponse getCategory(String idOrSlug);

    CategoryResponse createCategory(CategoryRequest request, MultipartFile imageFile);

    CategoryResponse updateCategory(String id, CategoryRequest request, MultipartFile imageFile);

    CategoryResponse updateCategoryImage(String id, MultipartFile imageFile);

    void deleteCategory(String id);
}
