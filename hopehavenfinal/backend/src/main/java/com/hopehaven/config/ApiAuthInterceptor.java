package com.hopehaven.config;

import com.hopehaven.model.AccountRole;
import com.hopehaven.model.AccountStatus;
import com.hopehaven.model.StaffAccount;
import com.hopehaven.repository.StaffAccountRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.HandlerMapping;

@Component
public class ApiAuthInterceptor implements HandlerInterceptor {

    private final StaffAccountRepository accounts;

    public ApiAuthInterceptor(StaffAccountRepository accounts) {
        this.accounts = accounts;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws Exception {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) return true;

        HttpSession session = request.getSession(false);
        Object sessionAccountId = session == null ? null : session.getAttribute("staffAccountId");
        if (!(sessionAccountId instanceof Long accountId)) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Sign in to access staff records.");
            return false;
        }

        StaffAccount account = accounts.findById(accountId).orElse(null);
        if (account == null || account.getStatus() != AccountStatus.ACTIVE) {
            if (session != null) session.invalidate();
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "This account is not active.");
            return false;
        }

        request.setAttribute("staffAccount", account);
        if (requiresAdmin(request) && account.getRole() != AccountRole.ADMIN) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Administrator access is required.");
            return false;
        }
        return true;
    }

    private boolean requiresAdmin(HttpServletRequest request) {
        // Use the route Spring matched. The raw URI can be disguised, e.g. /api/records/%73taff.
        Object route = request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE);
        if (route == null) return true;
        String path = route.toString();
        return path.startsWith("/api/records/staff")
                || path.startsWith("/api/records/donations")
                || path.startsWith("/api/records/sponsors")
                || path.startsWith("/api/records/inquiries")
                || path.startsWith("/api/auth/staff-accounts");
    }
}
