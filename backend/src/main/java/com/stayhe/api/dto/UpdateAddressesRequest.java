package com.stayhe.api.dto;

import jakarta.validation.Valid;

/**
 * Request payload for updating a user's saved billing and shipping addresses.
 */
public record UpdateAddressesRequest(
        @Valid AddressDto billingAddress,
        @Valid AddressDto shippingAddress
) {
}
