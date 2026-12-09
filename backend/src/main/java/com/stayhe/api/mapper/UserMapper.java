package com.stayhe.api.mapper;

import com.stayhe.api.dto.UserResponse;
import com.stayhe.api.model.AddressType;
import com.stayhe.api.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Component
@RequiredArgsConstructor
public class UserMapper {

    private final AddressMapper addressMapper;

    public UserResponse toResponse(User user) {
        List<String> wishlist = user.getWishlistProducts() != null
                ? user.getWishlistProducts().stream()
                        .map(p -> String.valueOf(p.getId()))
                        .toList()
                : Collections.emptyList();

        return new UserResponse(
                user.getId() != null ? String.valueOf(user.getId()) : null,
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getAvatarUrl(),
                addressMapper.toDto(user.getAddress(AddressType.BILLING)),
                addressMapper.toDto(user.getAddress(AddressType.SHIPPING)),
                wishlist,
                user.getCreatedAt()
        );
    }
}
