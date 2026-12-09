package com.stayhe.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Postal and contact address payload for user profiles and order checkouts.
 */
public record AddressDto(
        @NotBlank(message = "Full name is required")
        @Size(max = 120, message = "Full name must not exceed 120 characters")
        String fullName,

        @Size(max = 120, message = "Company name must not exceed 120 characters")
        String companyName,

        @NotBlank(message = "Street address is required")
        @Size(max = 200, message = "Street address must not exceed 200 characters")
        String streetAddress,

        @Size(max = 100, message = "Apartment/suite must not exceed 100 characters")
        String apartment,

        @NotBlank(message = "City is required")
        @Size(max = 100, message = "City must not exceed 100 characters")
        String city,

        @Size(max = 100, message = "State/region must not exceed 100 characters")
        String state,

        @NotBlank(message = "Postal code is required")
        @Size(max = 30, message = "Postal code must not exceed 30 characters")
        String postalCode,

        @NotBlank(message = "Country is required")
        @Size(max = 100, message = "Country must not exceed 100 characters")
        String country,

        @NotBlank(message = "Phone number is required")
        @Size(max = 30, message = "Phone number must not exceed 30 characters")
        String phone,

        @Email(message = "Email must be a valid email address")
        String email
) {
}
