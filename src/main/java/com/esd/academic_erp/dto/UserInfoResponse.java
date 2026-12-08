
package com.esd.academic_erp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// The logged-in user; the frontend uses "role" to pick the dashboard
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserInfoResponse {

    private String email;
    private String name;

    // ADMIN, FACULTY or USER
    private String role;
}
