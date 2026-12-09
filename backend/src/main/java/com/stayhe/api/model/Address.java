package com.stayhe.api.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Reusable embeddable postal and contact address used for user addresses and order snapshots.
 */
@Embeddable
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Address {

    @Column(name = "full_name", length = 120)
    private String fullName;

    @Column(name = "company_name", length = 120)
    private String companyName;

    @Column(name = "street_address", length = 200)
    private String streetAddress;

    @Column(name = "apartment", length = 100)
    private String apartment;

    @Column(name = "city", length = 100)
    private String city;

    @Column(name = "state", length = 100)
    private String state;

    @Column(name = "postal_code", length = 30)
    private String postalCode;

    @Column(name = "country", length = 100)
    private String country;

    @Column(name = "phone", length = 30)
    private String phone;

    @Column(name = "email", length = 180)
    private String email;
}
