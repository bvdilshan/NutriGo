package com.stayhe.api.service.impl;

import com.stayhe.api.dto.ProductFilterParams;
import com.stayhe.api.dto.ProductRequest;
import com.stayhe.api.dto.ProductResponse;
import com.stayhe.api.exception.BadRequestException;
import com.stayhe.api.exception.ConflictException;
import com.stayhe.api.exception.ResourceNotFoundException;
import com.stayhe.api.mapper.ProductMapper;
import com.stayhe.api.model.Category;
import com.stayhe.api.model.Product;
import com.stayhe.api.repository.CategoryRepository;
import com.stayhe.api.repository.ProductRepository;
import com.stayhe.api.service.ProductService;
import com.stayhe.api.service.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Provides catalog browsing, dynamic filtering, related product recommendations,
 * and admin CRUD operations for Stayhe healthy meals.
 */
@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private static final String PRODUCTS_PREFIX = "products";

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final StorageService storageService;
    private final ProductMapper productMapper;

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getProducts(ProductFilterParams filters, Pageable pageable) {
        if (filters != null && filters.minPrice() != null && filters.maxPrice() != null
                && filters.minPrice().compareTo(filters.maxPrice()) > 0) {
            throw new BadRequestException("minPrice cannot be greater than maxPrice");
        }

        Pageable effectivePageable = resolvePageable(filters != null ? filters.sort() : null, pageable);
        Long resolvedCategoryId = null;

        if (filters != null && StringUtils.hasText(filters.category())) {
            Optional<Category> matched = resolveCategoryByIdOrSlug(filters.category().trim());
            if (matched.isEmpty()) {
                return Page.empty(effectivePageable);
            }
            resolvedCategoryId = matched.get().getId();
        }

        Page<Product> page = productRepository.findFiltered(
                filters != null ? filters.search() : null,
                resolvedCategoryId,
                filters != null ? filters.minPrice() : null,
                filters != null ? filters.maxPrice() : null,
                filters != null ? filters.minRating() : null,
                filters != null ? filters.tag() : null,
                filters != null ? filters.featured() : null,
                filters != null ? filters.inStock() : null,
                effectivePageable
        );

        return page.map(productMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponse getProductById(String id) {
        return productMapper.toResponse(findProduct(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getRelatedProducts(String id, int limit) {
        Product product = findProduct(id);
        int boundedLimit = Math.max(1, Math.min(limit, 12));
        Long categoryId = product.getCategory() != null ? product.getCategory().getId() : null;
        List<Product> related = productRepository.findRelatedProducts(
                product.getId(),
                categoryId,
                product.getTags(),
                boundedLimit
        );
        return related.stream()
                .map(productMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public ProductResponse createProduct(ProductRequest request, List<MultipartFile> imageFiles) {
        Category category = resolveCategoryOrThrow(request.categoryId());

        String sku = normalizeOptional(request.sku());
        if (sku != null && productRepository.existsBySkuIgnoreCase(sku)) {
            throw new ConflictException("A product with SKU " + sku + " already exists");
        }

        List<String> combinedImages = collectImageUrls(request.imageUrls(), imageFiles);

        Product product = Product.builder()
                .title(request.title().trim())
                .sku(sku)
                .description(request.description().trim())
                .additionalInfo(request.additionalInfo() != null ? new LinkedHashMap<>(request.additionalInfo()) : new LinkedHashMap<>())
                .nutritionSummary(productMapper.toNutritionModel(request.nutritionSummary()))
                .price(request.price())
                .originalPrice(request.originalPrice())
                .discountPercent(resolveDiscountPercent(request))
                .stockQuantity(request.stockQuantity())
                .inStock(resolveInStock(request.stockQuantity(), request.inStock()))
                .rating(0.0)
                .reviewCount(0)
                .tags(cleanTags(request.tags()))
                .category(category)
                .imageUrls(combinedImages)
                .featured(Boolean.TRUE.equals(request.featured()))
                .build();

        Product saved = productRepository.save(product);
        return productMapper.toResponse(saved, category.getName());
    }

    @Override
    @Transactional
    public ProductResponse updateProduct(String id, ProductRequest request, List<MultipartFile> imageFiles) {
        Product existing = findProduct(id);
        Category category = resolveCategoryOrThrow(request.categoryId());

        String sku = normalizeOptional(request.sku());
        if (sku != null && productRepository.existsBySkuIgnoreCaseAndIdNot(sku, existing.getId())) {
            throw new ConflictException("A product with SKU " + sku + " already exists");
        }

        List<String> previousImages = existing.getImageUrls() != null ? List.copyOf(existing.getImageUrls()) : List.of();
        List<String> updatedImages = collectImageUrls(
                request.imageUrls() != null ? request.imageUrls() : previousImages,
                imageFiles
        );

        for (String oldUrl : previousImages) {
            if (!updatedImages.contains(oldUrl)) {
                storageService.deleteImageByUrlOrKey(oldUrl);
            }
        }

        existing.setTitle(request.title().trim());
        existing.setSku(sku);
        existing.setDescription(request.description().trim());
        existing.setAdditionalInfo(request.additionalInfo() != null ? new LinkedHashMap<>(request.additionalInfo()) : new LinkedHashMap<>());
        existing.setNutritionSummary(productMapper.toNutritionModel(request.nutritionSummary()));
        existing.setPrice(request.price());
        existing.setOriginalPrice(request.originalPrice());
        existing.setDiscountPercent(resolveDiscountPercent(request));
        existing.setStockQuantity(request.stockQuantity());
        existing.setInStock(resolveInStock(request.stockQuantity(), request.inStock()));
        existing.setTags(cleanTags(request.tags()));
        existing.setCategory(category);
        existing.setImageUrls(updatedImages);
        existing.setFeatured(Boolean.TRUE.equals(request.featured()));

        Product saved = productRepository.save(existing);
        return productMapper.toResponse(saved, category.getName());
    }

    @Override
    @Transactional
    public ProductResponse addProductImages(String id, List<MultipartFile> imageFiles) {
        if (imageFiles == null || imageFiles.isEmpty()) {
            throw new BadRequestException("At least one image file must be provided");
        }
        Product product = findProduct(id);
        List<String> urls = product.getImageUrls() != null ? new ArrayList<>(product.getImageUrls()) : new ArrayList<>();
        for (MultipartFile file : imageFiles) {
            if (file != null && !file.isEmpty()) {
                urls.add(storageService.storeImage(file, PRODUCTS_PREFIX).url());
            }
        }
        product.setImageUrls(urls);
        Product saved = productRepository.save(product);
        return productMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public void deleteProduct(String id) {
        Product product = findProduct(id);
        if (product.getImageUrls() != null) {
            product.getImageUrls().forEach(storageService::deleteImageByUrlOrKey);
        }
        productRepository.delete(product);
    }

    private Product findProduct(String id) {
        Long parsedId = IdUtils.parseId(id, "Product");
        return productRepository.findById(parsedId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    private Category resolveCategoryOrThrow(String categoryId) {
        Long parsedId = IdUtils.parseId(categoryId, "Category");
        return categoryRepository.findById(parsedId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + categoryId));
    }

    private Optional<Category> resolveCategoryByIdOrSlug(String idOrSlug) {
        return IdUtils.tryParseId(idOrSlug)
                .flatMap(categoryRepository::findById)
                .or(() -> categoryRepository.findBySlugIgnoreCase(idOrSlug));
    }

    private List<String> collectImageUrls(List<String> providedUrls, List<MultipartFile> imageFiles) {
        List<String> urls = new ArrayList<>();
        if (providedUrls != null) {
            for (String url : providedUrls) {
                if (StringUtils.hasText(url)) {
                    urls.add(url.trim());
                }
            }
        }
        if (imageFiles != null) {
            for (MultipartFile file : imageFiles) {
                if (file != null && !file.isEmpty()) {
                    urls.add(storageService.storeImage(file, PRODUCTS_PREFIX).url());
                }
            }
        }
        return urls;
    }

    private List<String> cleanTags(List<String> tags) {
        if (tags == null) {
            return new ArrayList<>();
        }
        return tags.stream()
                .filter(StringUtils::hasText)
                .map(String::trim)
                .distinct()
                .collect(Collectors.toCollection(ArrayList::new));
    }

    private boolean resolveInStock(Integer stockQuantity, Boolean requestedInStock) {
        if (stockQuantity == null || stockQuantity <= 0) {
            return false;
        }
        return requestedInStock == null || requestedInStock;
    }

    private Integer resolveDiscountPercent(ProductRequest request) {
        if (request.discountPercent() != null) {
            return request.discountPercent();
        }
        BigDecimal original = request.originalPrice();
        BigDecimal price = request.price();
        if (original != null && price != null && original.compareTo(price) > 0) {
            BigDecimal diff = original.subtract(price);
            return diff.multiply(BigDecimal.valueOf(100))
                    .divide(original, 0, RoundingMode.HALF_UP)
                    .intValue();
        }
        return 0;
    }

    private Pageable resolvePageable(String sortParam, Pageable pageable) {
        Sort sort = pageable.getSort();
        if (StringUtils.hasText(sortParam)) {
            sort = switch (sortParam.trim().toLowerCase(Locale.ROOT)) {
                case "price_asc", "price-asc" -> Sort.by(Sort.Direction.ASC, "price");
                case "price_desc", "price-desc" -> Sort.by(Sort.Direction.DESC, "price");
                case "rating", "top_rated" -> Sort.by(Sort.Direction.DESC, "rating", "reviewCount");
                case "popular" -> Sort.by(Sort.Direction.DESC, "reviewCount", "rating");
                case "oldest" -> Sort.by(Sort.Direction.ASC, "createdAt");
                case "title_asc", "name_asc" -> Sort.by(Sort.Direction.ASC, "title");
                case "title_desc", "name_desc" -> Sort.by(Sort.Direction.DESC, "title");
                default -> Sort.by(Sort.Direction.DESC, "createdAt");
            };
        } else if (sort.isUnsorted()) {
            sort = Sort.by(Sort.Direction.DESC, "createdAt");
        }
        return PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), sort);
    }

    private String normalizeOptional(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
