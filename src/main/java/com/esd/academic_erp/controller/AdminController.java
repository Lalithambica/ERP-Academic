
package com.esd.academic_erp.controller;

import com.esd.academic_erp.dto.CourseResponse;
import com.esd.academic_erp.dto.FacultyResponse;
import com.esd.academic_erp.service.FacultyService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final FacultyService facultyService;

    public AdminController(FacultyService facultyService) {
        this.facultyService = facultyService;
    }

    @GetMapping("/faculty")
    public ResponseEntity<List<FacultyResponse>> getAllFaculty() {

        return ResponseEntity.ok(facultyService.getAllFaculty());
    }

    @GetMapping("/faculty/{facultyId}/courses")
    public ResponseEntity<List<CourseResponse>> getFacultyCourses(
            @PathVariable Integer facultyId) {

        return ResponseEntity.ok(
                facultyService.getCoursesByFacultyId(facultyId)
        );
    }
}
