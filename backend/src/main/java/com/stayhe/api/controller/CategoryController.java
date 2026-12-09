package com.stayhe.api.controller;

import com.stayhe.api.dto.CategoryResponse;
import com.stayhe.api.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Public storefront endpoints for browsing active Stayhe categories.
 */
@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public ResponseEntity<List<CategoryResponse>> getCategories() {
        return ResponseEntity.ok(categoryService.getPublicCategories());
    }

    @GetMapping("/{idOrSlug}")
    public ResponseEntity<CategoryResponse> getCategory(@PathVariable String idOrSlug) {
        return ResponseEntity.ok(categoryService.getCategory(idOrSlug));
    }
}
