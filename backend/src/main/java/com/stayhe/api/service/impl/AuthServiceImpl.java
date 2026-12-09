package com.stayhe.api.service.impl;

import com.stayhe.api.dto.AuthResponse;
import com.stayhe.api.dto.LoginRequest;
import com.stayhe.api.dto.RegisterRequest;
import com.stayhe.api.dto.UserResponse;
import com.stayhe.api.exception.ConflictException;
import com.stayhe.api.exception.ResourceNotFoundException;
import com.stayhe.api.mapper.UserMapper;
import com.stayhe.api.model.Role;
import com.stayhe.api.model.User;
import com.stayhe.api.repository.UserRepository;
import com.stayhe.api.security.JwtService;
import com.stayhe.api.security.UserPrincipal;
import com.stayhe.api.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

/**
 * Handles customer registration, credential authentication, and current user lookup.
 */
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserMapper userMapper;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = normalizeEmail(request.email());
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An account with email " + normalizedEmail + " already exists");
        }

        // Public self-registration always assigns ROLE_USER; admin accounts must be seeded or promoted internally.
        User user = User.builder()
                .firstName(request.firstName().trim())
                .lastName(request.lastName().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.password()))
                .phone(request.phone() != null ? request.phone().trim() : null)
                .role(Role.ROLE_USER)
                .build();

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(new UserPrincipal(saved));
        return new AuthResponse(token, userMapper.toResponse(saved));
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = normalizeEmail(request.email());
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.password())
        );

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + normalizedEmail));

        String token = jwtService.generateToken(new UserPrincipal(user));
        return new AuthResponse(token, userMapper.toResponse(user));
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(normalizeEmail(userEmail))
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user account was not found"));
        return userMapper.toResponse(user);
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}
