package com.stayhe.api.service;

import com.stayhe.api.dto.ChangePasswordRequest;
import com.stayhe.api.dto.ProductResponse;
import com.stayhe.api.dto.UpdateAddressesRequest;
import com.stayhe.api.dto.UpdateProfileRequest;
import com.stayhe.api.dto.UserResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface UserService {

    UserResponse getProfile(String userId);

    UserResponse updateProfile(String userId, UpdateProfileRequest request);

    UserResponse updateAddresses(String userId, UpdateAddressesRequest request);

    UserResponse updateAvatar(String userId, MultipartFile file);

    void changePassword(String userId, ChangePasswordRequest request);

    List<ProductResponse> getWishlist(String userId);

    UserResponse addToWishlist(String userId, String productId);

    UserResponse removeFromWishlist(String userId, String productId);
}
