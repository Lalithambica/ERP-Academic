
package com.esd.academic_erp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// One faculty member, as shown in the admin's faculty dropdown
@Data
@NoArgsConstructor
@AllArgsConstructor
public class FacultyResponse {

    private Integer facultyId;
    private String firstName;
    private String lastName;
    private String email;
    private String title;
}
