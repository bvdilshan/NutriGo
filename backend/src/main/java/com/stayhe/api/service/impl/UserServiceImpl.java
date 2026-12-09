package com.stayhe.api.service.impl;

import com.stayhe.api.dto.ChangePasswordRequest;
import com.stayhe.api.dto.ImageUploadResponse;
import com.stayhe.api.dto.ProductResponse;
import com.stayhe.api.dto.UpdateAddressesRequest;
import com.stayhe.api.dto.UpdateProfileRequest;
import com.stayhe.api.dto.UserResponse;
import com.stayhe.api.exception.BadRequestException;
import com.stayhe.api.exception.ResourceNotFoundException;
import com.stayhe.api.mapper.AddressMapper;
import com.stayhe.api.mapper.ProductMapper;
import com.stayhe.api.mapper.UserMapper;
import com.stayhe.api.model.AddressType;
import com.stayhe.api.model.Product;
import com.stayhe.api.model.User;
import com.stayhe.api.repository.ProductRepository;
import com.stayhe.api.repository.UserRepository;
import com.stayhe.api.service.StorageService;
import com.stayhe.api.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * Manages authenticated user profiles, billing/shipping addresses, S3 avatars, and wishlists.
 */
@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private static final String AVATARS_PREFIX = "avatars";

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final StorageService storageService;
    private final PasswordEncoder passwordEncoder;
    private final UserMapper userMapper;
    private final AddressMapper addressMapper;
    private final ProductMapper productMapper;

    @Override
    @Transactional(readOnly = true)
    public UserResponse getProfile(String userId) {
        return userMapper.toResponse(findUser(userId));
    }

    @Override
    @Transactional
    public UserResponse updateProfile(String userId, UpdateProfileRequest request) {
        User user = findUser(userId);
        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setPhone(request.phone() != null ? request.phone().trim() : null);

        if (request.avatarUrl() != null && !request.avatarUrl().equals(user.getAvatarUrl())) {
            storageService.deleteImageByUrlOrKey(user.getAvatarUrl());
            user.setAvatarUrl(request.avatarUrl().isBlank() ? null : request.avatarUrl().trim());
        }

        return userMapper.toResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse updateAddresses(String userId, UpdateAddressesRequest request) {
        User user = findUser(userId);
        if (request.billingAddress() != null) {
            user.setAddress(AddressType.BILLING, addressMapper.toModel(request.billingAddress()));
        }
        if (request.shippingAddress() != null) {
            user.setAddress(AddressType.SHIPPING, addressMapper.toModel(request.shippingAddress()));
        }
        return userMapper.toResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse updateAvatar(String userId, MultipartFile file) {
        User user = findUser(userId);
        ImageUploadResponse uploaded = storageService.storeImage(file, AVATARS_PREFIX);
        storageService.deleteImageByUrlOrKey(user.getAvatarUrl());
        user.setAvatarUrl(uploaded.url());
        return userMapper.toResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public void changePassword(String userId, ChangePasswordRequest request) {
        User user = findUser(userId);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect");
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new BadRequestException("New password must differ from your current password");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getWishlist(String userId) {
        User user = findUser(userId);
        if (user.getWishlistProducts() == null || user.getWishlistProducts().isEmpty()) {
            return List.of();
        }
        return user.getWishlistProducts().stream()
                .map(productMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public UserResponse addToWishlist(String userId, String productId) {
        Long prodId = IdUtils.parseId(productId, "Product");
        Product product = productRepository.findById(prodId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        User user = findUser(userId);
        boolean alreadyPresent = user.getWishlistProducts().stream()
                .anyMatch(p -> prodId.equals(p.getId()));
        if (!alreadyPresent) {
            user.getWishlistProducts().add(product);
            user = userRepository.save(user);
        }
        return userMapper.toResponse(user);
    }

    @Override
    @Transactional
    public UserResponse removeFromWishlist(String userId, String productId) {
        Long prodId = IdUtils.parseId(productId, "Product");
        User user = findUser(userId);
        boolean removed = user.getWishlistProducts().removeIf(p -> prodId.equals(p.getId()));
        if (removed) {
            user = userRepository.save(user);
        }
        return userMapper.toResponse(user);
    }

    private User findUser(String userId) {
        Long id = IdUtils.parseId(userId, "User");
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
    }
}
