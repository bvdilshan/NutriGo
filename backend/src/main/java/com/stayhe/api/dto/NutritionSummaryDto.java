package com.stayhe.api.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

/**
 * Nutritional facts payload for a healthy meal product.
 */
public record NutritionSummaryDto(
        @Min(value = 0, message = "Calories must be zero or positive")
        Integer calories,

        @DecimalMin(value = "0.0", message = "Protein must be zero or positive")
        Double protein,

        @DecimalMin(value = "0.0", message = "Carbs must be zero or positive")
        Double carbs,

        @DecimalMin(value = "0.0", message = "Fat must be zero or positive")
        Double fat,

        @DecimalMin(value = "0.0", message = "Fiber must be zero or positive")
        Double fiber,

        @Size(max = 60, message = "Serving size must not exceed 60 characters")
        String servingSize,

        @Size(max = 300, message = "Nutrition summary must not exceed 300 characters")
        String summary
) {
}
