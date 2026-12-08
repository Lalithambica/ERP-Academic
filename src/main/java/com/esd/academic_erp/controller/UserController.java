
package com.esd.academic_erp.controller;

import com.esd.academic_erp.dto.UserInfoResponse;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Set;
import java.util.stream.Collectors;

@RestController
public class UserController {

    // Get the logged-in user and their role, so the frontend
    // can show the admin or the faculty dashboard
    @GetMapping("/api/me")
    public ResponseEntity<UserInfoResponse> getCurrentUser(
            Authentication authentication) {

        Set<String> authorities = authentication.getAuthorities()
                .stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toSet());

        String role;

        if (authorities.contains("ROLE_ADMIN")) {
            role = "ADMIN";
        } else if (authorities.contains("ROLE_FACULTY")) {
            role = "FACULTY";
        } else {
            role = "USER";
        }

        String name = authentication.getPrincipal() instanceof OidcUser oidcUser
                ? oidcUser.getFullName()
                : null;

        return ResponseEntity.ok(
                new UserInfoResponse(authentication.getName(), name, role)
        );
    }
}
