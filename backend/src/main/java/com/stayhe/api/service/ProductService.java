package com.stayhe.api.service;

import com.stayhe.api.dto.ProductFilterParams;
import com.stayhe.api.dto.ProductRequest;
import com.stayhe.api.dto.ProductResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ProductService {

    Page<ProductResponse> getProducts(ProductFilterParams filters, Pageable pageable);

    ProductResponse getProductById(String id);

    List<ProductResponse> getRelatedProducts(String id, int limit);

    ProductResponse createProduct(ProductRequest request, List<MultipartFile> imageFiles);

    ProductResponse updateProduct(String id, ProductRequest request, List<MultipartFile> imageFiles);

    ProductResponse addProductImages(String id, List<MultipartFile> imageFiles);

    void deleteProduct(String id);
}
