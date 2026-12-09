package com.stayhe.api.repository;

import com.stayhe.api.model.Category;
import com.stayhe.api.model.NutritionSummary;
import com.stayhe.api.model.Product;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class ProductRepositoryJpaTest {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ProductRepository productRepository;

    @Test
    void findFilteredAndRelated_workWithJpaCriteriaAndNormalizedTables() {
        Category bowls = categoryRepository.save(Category.builder()
                .name("Healthy Bowls")
                .slug("healthy-bowls")
                .active(true)
                .build());

        Category drinks = categoryRepository.save(Category.builder()
                .name("Cold-Pressed Drinks")
                .slug("cold-pressed-drinks")
                .active(true)
                .build());

        Product quinoaBowl = productRepository.save(Product.builder()
                .title("Mediterranean Quinoa Bowl")
                .sku("STH-BWL-01")
                .description("Warm quinoa with roasted chickpeas and greens")
                .price(new BigDecimal("14.00"))
                .stockQuantity(20)
                .inStock(true)
                .rating(4.8)
                .reviewCount(12)
                .featured(true)
                .category(bowls)
                .tags(List.of("Organic", "High Protein"))
                .imageUrls(List.of("https://cdn.stayhe.com/products/quinoa.jpg"))
                .nutritionSummary(NutritionSummary.builder().calories(450).protein(18.0).build())
                .build());

        Product kaleBowl = productRepository.save(Product.builder()
                .title("Spicy Sesame Kale Bowl")
                .sku("STH-BWL-02")
                .description("Crisp kale with sesame tofu")
                .price(new BigDecimal("12.50"))
                .stockQuantity(15)
                .inStock(true)
                .rating(4.5)
                .reviewCount(5)
                .featured(false)
                .category(bowls)
                .tags(List.of("Organic", "Vegan"))
                .build());

        productRepository.save(Product.builder()
                .title("Green Ginger Tonic")
                .sku("STH-DRK-01")
                .description("Cold-pressed kale and ginger juice")
                .price(new BigDecimal("7.50"))
                .stockQuantity(30)
                .inStock(true)
                .rating(4.9)
                .reviewCount(20)
                .featured(true)
                .category(drinks)
                .tags(List.of("Cold-Pressed"))
                .build());

        Page<Product> filtered = productRepository.findFiltered(
                "quinoa",
                bowls.getId(),
                new BigDecimal("10.00"),
                new BigDecimal("20.00"),
                4.5,
                "High Protein",
                true,
                true,
                PageRequest.of(0, 10, Sort.by(Sort.Direction.ASC, "price"))
        );

        assertThat(filtered.getTotalElements()).isEqualTo(1);
        assertThat(filtered.getContent().get(0).getTitle()).isEqualTo("Mediterranean Quinoa Bowl");

        List<Product> related = productRepository.findRelatedProducts(
                quinoaBowl.getId(),
                bowls.getId(),
                List.of("Organic"),
                4
        );

        assertThat(related).hasSize(1);
        assertThat(related.get(0).getId()).isEqualTo(kaleBowl.getId());
    }
}
