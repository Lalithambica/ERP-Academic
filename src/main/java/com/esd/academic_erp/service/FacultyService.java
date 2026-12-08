
package com.esd.academic_erp.service;

import com.esd.academic_erp.dto.CourseResponse;
import com.esd.academic_erp.dto.FacultyResponse;
import com.esd.academic_erp.entity.Course;
import com.esd.academic_erp.entity.Employee;
import com.esd.academic_erp.entity.FacultyCourse;
import com.esd.academic_erp.repository.CourseRepository;
import com.esd.academic_erp.repository.EmployeeRepository;
import com.esd.academic_erp.repository.FacultyCourseRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

import com.esd.academic_erp.exception.ResourceNotFoundException;

@Service
public class FacultyService {

    private final EmployeeRepository employeeRepository;
    private final FacultyCourseRepository facultyCourseRepository;
    private final CourseRepository courseRepository;

    public FacultyService(
            EmployeeRepository employeeRepository,
            FacultyCourseRepository facultyCourseRepository,
            CourseRepository courseRepository) {

        this.employeeRepository = employeeRepository;
        this.facultyCourseRepository = facultyCourseRepository;
        this.courseRepository = courseRepository;
    }

    // Faculty: courses taught by the logged-in faculty member
    @Transactional(readOnly = true)
    public List<CourseResponse> getFacultyCourses(String email) {

        // Find the faculty member using their email
        Employee faculty = employeeRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Faculty member not found"));

        return getCoursesTaughtBy(faculty.getEmployeeId());
    }

    // Admin: list every faculty member for the dropdown
    @Transactional(readOnly = true)
    public List<FacultyResponse> getAllFaculty() {

        return employeeRepository.findAllByOrderByFirstNameAscLastNameAsc()
                .stream()
                .map(employee -> new FacultyResponse(
                        employee.getEmployeeId(),
                        employee.getFirstName(),
                        employee.getLastName(),
                        employee.getEmail(),
                        employee.getTitle()
                ))
                .toList();
    }

    // Admin: courses taught by the faculty member selected in the dropdown
    @Transactional(readOnly = true)
    public List<CourseResponse> getCoursesByFacultyId(Integer facultyId) {

        if (!employeeRepository.existsById(facultyId)) {
            throw new ResourceNotFoundException(
                    "Faculty member with ID " + facultyId + " not found"
            );
        }

        return getCoursesTaughtBy(facultyId);
    }

    // Shared by the faculty and admin views
    private List<CourseResponse> getCoursesTaughtBy(Integer facultyId) {

        // Find all courses assigned to this faculty member
        List<Integer> courseIds =
                facultyCourseRepository.findByFaculty(facultyId)
                        .stream()
                        .map(FacultyCourse::getCourseId)
                        .toList();

        // Convert the course entities into DTOs
        return courseRepository.findAllById(courseIds)
                .stream()
                .sorted(Comparator.comparing(Course::getCourseCode))
                .map(course -> new CourseResponse(
                        course.getCourseId(),
                        course.getCourseCode(),
                        course.getName(),
                        course.getCredits(),
                        course.getYear(),
                        course.getTerm(),
                        course.getCapacity()
                ))
                .toList();
    }
}
