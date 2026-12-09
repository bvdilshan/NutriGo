package com.stayhe.api.service.impl;

import com.stayhe.api.dto.CategoryRequest;
import com.stayhe.api.dto.CategoryResponse;
import com.stayhe.api.dto.ImageUploadResponse;
import com.stayhe.api.exception.ConflictException;
import com.stayhe.api.exception.ResourceNotFoundException;
import com.stayhe.api.mapper.CategoryMapper;
import com.stayhe.api.model.Category;
import com.stayhe.api.repository.CategoryRepository;
import com.stayhe.api.service.CategoryService;
import com.stayhe.api.service.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Locale;

/**
 * Manages product categories and their S3-backed category images.
 */
@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private static final String CATEGORIES_PREFIX = "categories";

    private final CategoryRepository categoryRepository;
    private final StorageService storageService;
    private final CategoryMapper categoryMapper;

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> getPublicCategories() {
        return categoryRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(categoryMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories() {
        return categoryRepository.findAll(Sort.by(Sort.Direction.ASC, "name")).stream()
                .map(categoryMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponse getCategory(String idOrSlug) {
        Category category = IdUtils.tryParseId(idOrSlug)
                .flatMap(categoryRepository::findById)
                .or(() -> categoryRepository.findBySlugIgnoreCase(idOrSlug))
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + idOrSlug));
        return categoryMapper.toResponse(category);
    }

    @Override
    @Transactional
    public CategoryResponse createCategory(CategoryRequest request, MultipartFile imageFile) {
        String slug = resolveSlug(request.slug(), request.name());
        if (categoryRepository.existsBySlugIgnoreCase(slug)) {
            throw new ConflictException("Category slug already exists: " + slug);
        }

        String imageUrl = request.imageUrl();
        if (imageFile != null && !imageFile.isEmpty()) {
            ImageUploadResponse uploaded = storageService.storeImage(imageFile, CATEGORIES_PREFIX);
            imageUrl = uploaded.url();
        }

        Category category = Category.builder()
                .name(request.name().trim())
                .slug(slug)
                .description(request.description())
                .imageUrl(imageUrl)
                .active(request.active() == null || request.active())
                .build();

        return categoryMapper.toResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public CategoryResponse updateCategory(String id, CategoryRequest request, MultipartFile imageFile) {
        Category category = findCategoryById(id);
        String slug = resolveSlug(request.slug(), request.name());
        if (categoryRepository.existsBySlugIgnoreCaseAndIdNot(slug, category.getId())) {
            throw new ConflictException("Category slug already exists: " + slug);
        }

        category.setName(request.name().trim());
        category.setSlug(slug);
        category.setDescription(request.description());
        if (request.active() != null) {
            category.setActive(request.active());
        }

        if (imageFile != null && !imageFile.isEmpty()) {
            storageService.deleteImageByUrlOrKey(category.getImageUrl());
            category.setImageUrl(storageService.storeImage(imageFile, CATEGORIES_PREFIX).url());
        } else if (request.imageUrl() != null && !request.imageUrl().equals(category.getImageUrl())) {
            storageService.deleteImageByUrlOrKey(category.getImageUrl());
            category.setImageUrl(request.imageUrl());
        }

        return categoryMapper.toResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public CategoryResponse updateCategoryImage(String id, MultipartFile imageFile) {
        Category category = findCategoryById(id);
        ImageUploadResponse uploaded = storageService.storeImage(imageFile, CATEGORIES_PREFIX);
        storageService.deleteImageByUrlOrKey(category.getImageUrl());
        category.setImageUrl(uploaded.url());
        return categoryMapper.toResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public void deleteCategory(String id) {
        Category category = findCategoryById(id);
        storageService.deleteImageByUrlOrKey(category.getImageUrl());
        categoryRepository.delete(category);
    }

    private Category findCategoryById(String id) {
        Long parsedId = IdUtils.parseId(id, "Category");
        return categoryRepository.findById(parsedId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
    }

    private String resolveSlug(String requestedSlug, String name) {
        String base = StringUtils.hasText(requestedSlug) ? requestedSlug : name;
        String normalized = base.trim()
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
        return normalized.isEmpty() ? "category" : normalized;
    }
}
