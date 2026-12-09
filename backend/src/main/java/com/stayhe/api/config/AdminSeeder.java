package com.stayhe.api.config;

import com.stayhe.api.model.Role;
import com.stayhe.api.model.User;
import com.stayhe.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

/**
 * Seeds an initial {@code ROLE_ADMIN} user on startup when explicitly configured via
 * environment variables ({@code ADMIN_SEED_ENABLED=true}, {@code ADMIN_EMAIL}, {@code ADMIN_PASSWORD}).
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class AdminSeeder implements ApplicationRunner {

    private final AppProperties appProperties;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        AppProperties.Admin adminConfig = appProperties.getAdmin();
        if (!adminConfig.isSeedEnabled()) {
            return;
        }

        String email = adminConfig.getEmail() != null ? adminConfig.getEmail().trim().toLowerCase(Locale.ROOT) : "";
        String password = adminConfig.getPassword() != null ? adminConfig.getPassword() : "";

        if (email.isBlank() || password.isBlank()) {
            log.warn("Admin seeding is enabled, but ADMIN_EMAIL or ADMIN_PASSWORD is blank; skipping admin seed");
            return;
        }

        if (userRepository.existsByEmailIgnoreCase(email)) {
            log.debug("Initial admin account {} already exists", email);
            return;
        }

        User adminUser = User.builder()
                .firstName(adminConfig.getFirstName())
                .lastName(adminConfig.getLastName())
                .email(email)
                .passwordHash(passwordEncoder.encode(password))
                .role(Role.ROLE_ADMIN)
                .build();

        userRepository.save(adminUser);
        log.info("Seeded initial Stayhe admin account for {}", email);
    }
}
