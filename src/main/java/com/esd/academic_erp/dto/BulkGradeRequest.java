
package com.esd.academic_erp.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BulkGradeRequest {

    @NotEmpty(message = "Select at least one student")
    private List<@NotNull Integer> studentIds;

    @NotNull(message = "Grade ID is required")
    private Integer gradeId;

    @Size(max = 1000, message = "Comments must be at most 1000 characters")
    private String comments;
}
