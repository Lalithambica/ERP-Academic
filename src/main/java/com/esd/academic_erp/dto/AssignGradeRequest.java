
package com.esd.academic_erp.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AssignGradeRequest {

    @NotNull(message = "Grade ID is required")
    private Integer gradeId;

    @Size(max = 1000, message = "Comments must be at most 1000 characters")
    private String comments;
}
