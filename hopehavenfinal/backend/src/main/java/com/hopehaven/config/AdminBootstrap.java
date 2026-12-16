package com.hopehaven.config;

import com.hopehaven.model.AccountRole;
import com.hopehaven.model.AccountStatus;
import com.hopehaven.model.StaffAccount;
import com.hopehaven.repository.StaffAccountRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Configuration
public class AdminBootstrap {

    @Bean
    ApplicationRunner bootstrapAdmin(
            StaffAccountRepository accounts,
            PasswordEncoder passwordEncoder,
            @Value("${hopehaven.bootstrap.admin-email:}") String configuredEmail,
            @Value("${hopehaven.bootstrap.admin-password:}") String configuredPassword,
            @Value("${hopehaven.bootstrap.admin-name:Hope Haven Administrator}") String configuredName) {
        return args -> {
            String email = configuredEmail.trim().toLowerCase(Locale.ROOT);
            if (email.isEmpty() && configuredPassword.isEmpty()) return;
            if (email.isEmpty() || configuredPassword.isEmpty()) {
                throw new IllegalStateException("Set both HOPEHAVEN_ADMIN_EMAIL and HOPEHAVEN_ADMIN_PASSWORD.");
            }
            if (configuredPassword.getBytes(StandardCharsets.UTF_8).length > 72) {
                throw new IllegalStateException("HOPEHAVEN_ADMIN_PASSWORD must be at most 72 UTF-8 bytes.");
            }

            StaffAccount existing = accounts.findByEmailIgnoreCase(email).orElse(null);
            if (existing != null) {
                if (existing.getRole() != AccountRole.ADMIN) {
                    throw new IllegalStateException("The configured admin email already belongs to a non-admin account.");
                }
                return;
            }

            StaffAccount admin = new StaffAccount();
            admin.setFullName(configuredName);
            admin.setEmail(email);
            admin.setPasswordHash(passwordEncoder.encode(configuredPassword));
            admin.setRole(AccountRole.ADMIN);
            admin.setStatus(AccountStatus.ACTIVE);
            accounts.save(admin);
        };
    }
}
