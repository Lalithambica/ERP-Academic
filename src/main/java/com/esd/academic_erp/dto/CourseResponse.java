
package com.esd.academic_erp.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CourseResponse {

    private Integer courseId;
    private String courseCode;
    private String name;
    private Integer credits;
    private Integer year;
    private String term;
    private Integer capacity;
}
