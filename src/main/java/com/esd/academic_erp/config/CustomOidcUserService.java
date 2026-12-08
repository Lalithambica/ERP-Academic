
package com.esd.academic_erp.config;

import com.esd.academic_erp.repository.EmployeeRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;

import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.Set;
import java.util.Arrays;
import java.util.Locale;

@Service
public class CustomOidcUserService extends OidcUserService {

    private final EmployeeRepository employeeRepository;

    @Value("${app.security.admin-emails:}")
    private String adminEmails;

    public CustomOidcUserService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Override
    public OidcUser loadUser(OidcUserRequest userRequest) {

        OidcUser oidcUser = super.loadUser(userRequest);

        String email = oidcUser.getAttribute("email");

        if (email == null || email.isBlank()) {
            // An OAuth2AuthenticationException makes Spring Security treat this
            // as a failed login (redirect to the failure URL) instead of a 500
            throw new OAuth2AuthenticationException(
                    new OAuth2Error("missing_email"),
                    "Google account did not provide an email address"
            );
        }

        email = email.trim().toLowerCase(Locale.ROOT);

        Set<GrantedAuthority> authorities =
                new HashSet<>(oidcUser.getAuthorities());

        if (isAdmin(email)) {

            authorities.add(
                    new SimpleGrantedAuthority("ROLE_ADMIN")
            );

        } else if (employeeRepository.findByEmail(email).isPresent()) {

            authorities.add(
                    new SimpleGrantedAuthority("ROLE_FACULTY")
            );

        } else {

            authorities.add(
                    new SimpleGrantedAuthority("ROLE_USER")
            );
        }

        return new DefaultOidcUser(
                authorities,
                oidcUser.getIdToken(),
                "email"
        );
    }

    private boolean isAdmin(String email) {

        if (adminEmails == null || adminEmails.isBlank()) {
            return false;
        }

        return Arrays.stream(adminEmails.split(","))
                .map(String::trim)
                .map(value -> value.toLowerCase(Locale.ROOT))
                .anyMatch(email::equals);
    }
}
