package com.stayhe.api.config;

import com.stayhe.api.model.Role;
import com.stayhe.api.model.User;
import com.stayhe.api.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminSeederTest {

    @Mock
    private UserRepository userRepository;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Test
    void run_seedsAdminWhenEnabledAndMissing() {
        AppProperties props = new AppProperties();
        props.getAdmin().setSeedEnabled(true);
        props.getAdmin().setEmail("admin@stayhe.com");
        props.getAdmin().setPassword("AdminSecret123!");

        when(userRepository.existsByEmailIgnoreCase("admin@stayhe.com")).thenReturn(false);

        AdminSeeder seeder = new AdminSeeder(props, userRepository, passwordEncoder);
        seeder.run(new DefaultApplicationArguments());

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        assertThat(captor.getValue().getRole()).isEqualTo(Role.ROLE_ADMIN);
        assertThat(captor.getValue().getEmail()).isEqualTo("admin@stayhe.com");
        assertThat(passwordEncoder.matches("AdminSecret123!", captor.getValue().getPasswordHash())).isTrue();
    }

    @Test
    void run_skipsWhenDisabled() {
        AppProperties props = new AppProperties();
        props.getAdmin().setSeedEnabled(false);

        AdminSeeder seeder = new AdminSeeder(props, userRepository, passwordEncoder);
        seeder.run(new DefaultApplicationArguments());

        verify(userRepository, never()).save(any());
    }
}
