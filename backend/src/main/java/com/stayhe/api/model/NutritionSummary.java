package com.stayhe.api.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Embedded macronutrient and serving information for a healthy meal product.
 */
@Embeddable
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NutritionSummary {

    @Column(name = "nutrition_calories")
    private Integer calories;

    @Column(name = "nutrition_protein")
    private Double protein;

    @Column(name = "nutrition_carbs")
    private Double carbs;

    @Column(name = "nutrition_fat")
    private Double fat;

    @Column(name = "nutrition_fiber")
    private Double fiber;

    @Column(name = "nutrition_serving_size", length = 60)
    private String servingSize;

    @Column(name = "nutrition_summary", length = 300)
    private String summary;
}
