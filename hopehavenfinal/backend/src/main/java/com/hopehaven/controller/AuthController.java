package com.hopehaven.controller;

import com.hopehaven.model.*;
import com.hopehaven.repository.StaffAccountRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final StaffAccountRepository accounts;
    private final PasswordEncoder passwordEncoder;

    public AuthController(StaffAccountRepository accounts, PasswordEncoder passwordEncoder) {
        this.accounts = accounts;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> register(@Valid @RequestBody StaffRegistrationRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (accounts.existsByEmailIgnoreCase(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "An account request already exists for this email."));
        }

        // BCrypt accepts at most 72 bytes, and accented characters use more than one byte each.
        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Password is too long. Use a shorter password."));
        }

        StaffAccount account = new StaffAccount();
        account.setFullName(request.fullName().trim());
        account.setEmail(email);
        account.setPasswordHash(passwordEncoder.encode(request.password()));
        account.setRole(AccountRole.STAFF);
        account.setStatus(AccountStatus.PENDING);
        accounts.save(account);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "Your staff access request was received and is awaiting approval."));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request, HttpServletRequest servletRequest) {
        StaffAccount account = accounts.findByEmailIgnoreCase(request.email().trim())
                .orElse(null);
        if (account == null || !passwordEncoder.matches(request.password(), account.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Email or password is incorrect."));
        }
        if (account.getStatus() != AccountStatus.ACTIVE) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "This account is awaiting approval or has been disabled."));
        }

        HttpSession session = servletRequest.getSession(true);
        servletRequest.changeSessionId();
        session.setAttribute("staffAccountId", account.getId());
        return ResponseEntity.ok(AccountSummary.from(account));
    }

    @GetMapping("/me")
    public AccountSummary currentUser(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        Object value = session == null ? null : session.getAttribute("staffAccountId");
        StaffAccount account = value instanceof Long accountId
                ? accounts.findById(accountId).orElse(null)
                : null;
        if (account == null || account.getStatus() != AccountStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
        return AccountSummary.from(account);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();
    }

    @GetMapping("/staff-accounts")
    public List<AccountSummary> getStaffAccounts() {
        return accounts.findAll().stream().map(AccountSummary::from).toList();
    }

    @PutMapping("/staff-accounts/{id}/access")
    public ResponseEntity<AccountSummary> updateStaffAccess(
            @PathVariable Long id, @Valid @RequestBody AccountAccessRequest request) {
        return accounts.findById(id).map(account -> {
            boolean disablingLastAdmin = account.getRole() == AccountRole.ADMIN
                    && account.getStatus() == AccountStatus.ACTIVE
                    && (request.role() != AccountRole.ADMIN || request.status() != AccountStatus.ACTIVE)
                    && accounts.countByRoleAndStatus(AccountRole.ADMIN, AccountStatus.ACTIVE) <= 1;
            if (disablingLastAdmin) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "At least one active administrator is required.");
            }
            account.setRole(request.role());
            account.setStatus(request.status());
            return ResponseEntity.ok(AccountSummary.from(accounts.save(account)));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

}
