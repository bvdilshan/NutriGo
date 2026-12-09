package com.stayhe.api.service.impl;

import com.stayhe.api.dto.AuthResponse;
import com.stayhe.api.dto.RegisterRequest;
import com.stayhe.api.exception.ConflictException;
import com.stayhe.api.mapper.AddressMapper;
import com.stayhe.api.mapper.UserMapper;
import com.stayhe.api.model.Role;
import com.stayhe.api.model.User;
import com.stayhe.api.repository.UserRepository;
import com.stayhe.api.security.JwtService;
import com.stayhe.api.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private JwtService jwtService;
    @Mock
    private AuthenticationManager authenticationManager;

    private AuthServiceImpl authService;

    @BeforeEach
    void setUp() {
        PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
        UserMapper userMapper = new UserMapper(new AddressMapper());
        authService = new AuthServiceImpl(userRepository, passwordEncoder, jwtService, authenticationManager, userMapper);
    }

    @Test
    void register_assignsRoleUserAndEncodesPassword() {
        when(userRepository.existsByEmailIgnoreCase("alex@stayhe.com")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(99L);
            return u;
        });
        when(jwtService.generateToken(any(UserPrincipal.class))).thenReturn("signed-jwt-token");

        AuthResponse response = authService.register(
                new RegisterRequest("Alex", "Green", "Alex@Stayhe.com", "StrongPass123", "555-1212"));

        assertThat(response.token()).isEqualTo("signed-jwt-token");
        assertThat(response.tokenType()).isEqualTo("Bearer");
        assertThat(response.user().id()).isEqualTo("99");
        assertThat(response.user().email()).isEqualTo("alex@stayhe.com");
        assertThat(response.user().role()).isEqualTo(Role.ROLE_USER);
    }

    @Test
    void register_throwsConflictForDuplicateEmail() {
        when(userRepository.existsByEmailIgnoreCase("alex@stayhe.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(
                new RegisterRequest("Alex", "Green", "alex@stayhe.com", "StrongPass123", null)))
                .isInstanceOf(ConflictException.class);
    }
}
