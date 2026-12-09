package com.stayhe.api.mapper;

import com.stayhe.api.dto.AddressDto;
import com.stayhe.api.model.Address;
import org.springframework.stereotype.Component;

@Component
public class AddressMapper {

    public Address toModel(AddressDto dto) {
        if (dto == null) {
            return null;
        }
        return Address.builder()
                .fullName(dto.fullName())
                .companyName(dto.companyName())
                .streetAddress(dto.streetAddress())
                .apartment(dto.apartment())
                .city(dto.city())
                .state(dto.state())
                .postalCode(dto.postalCode())
                .country(dto.country())
                .phone(dto.phone())
                .email(dto.email())
                .build();
    }

    public AddressDto toDto(Address model) {
        if (model == null) {
            return null;
        }
        return new AddressDto(
                model.getFullName(),
                model.getCompanyName(),
                model.getStreetAddress(),
                model.getApartment(),
                model.getCity(),
                model.getState(),
                model.getPostalCode(),
                model.getCountry(),
                model.getPhone(),
                model.getEmail()
        );
    }
}
