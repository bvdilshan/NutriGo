package com.stayhe.api.service;

import com.stayhe.api.dto.AuthResponse;
import com.stayhe.api.dto.LoginRequest;
import com.stayhe.api.dto.RegisterRequest;
import com.stayhe.api.dto.UserResponse;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    UserResponse getCurrentUser(String userEmail);
}
