package com.esd.academic_erp;

import com.esd.academic_erp.config.CustomOidcUserService;
import com.esd.academic_erp.config.SecurityConfig;
import com.esd.academic_erp.controller.AdminController;
import com.esd.academic_erp.controller.FacultyController;
import com.esd.academic_erp.controller.GradeController;
import com.esd.academic_erp.controller.StudentGradeController;
import com.esd.academic_erp.controller.UserController;
import com.esd.academic_erp.dto.CourseResponse;
import com.esd.academic_erp.dto.FacultyResponse;
import com.esd.academic_erp.exception.ResourceNotFoundException;
import com.esd.academic_erp.service.FacultyService;
import com.esd.academic_erp.service.GradeService;
import com.esd.academic_erp.service.StudentGradeService;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.List;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.oidcLogin;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Checks role-based access (Admin / Faculty / unregistered user) and that
 * expected errors return 4xx JSON responses instead of 500.
 * Services are mocked, so no database or Google account is needed.
 */
@WebMvcTest(controllers = {
        AdminController.class,
        FacultyController.class,
        GradeController.class,
        StudentGradeController.class,
        UserController.class
})
@Import(SecurityConfig.class)
@TestPropertySource(properties = {
        "spring.security.oauth2.client.registration.google.client-id=test-client",
        "spring.security.oauth2.client.registration.google.client-secret=test-secret"
})
class SecurityAndErrorHandlingTests {

    private static final String GRADE_URL =
            "/api/faculty/courses/1/students/1/grade";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private FacultyService facultyService;

    @MockitoBean
    private GradeService gradeService;

    @MockitoBean
    private StudentGradeService studentGradeService;

    @MockitoBean
    private CustomOidcUserService customOidcUserService;

    // Simulates a Google login with the role CustomOidcUserService would assign
    private static RequestPostProcessor loginAs(String email, String role) {

        OidcIdToken idToken = OidcIdToken.withTokenValue("test-token")
                .claim("sub", email)
                .claim("email", email)
                .claim("name", "Test " + role)
                .build();

        DefaultOidcUser user = new DefaultOidcUser(
                List.of(new SimpleGrantedAuthority("ROLE_" + role)),
                idToken,
                "email"
        );

        return oidcLogin().oidcUser(user);
    }

    private static RequestPostProcessor admin() {
        return loginAs("admin@example.com", "ADMIN");
    }

    private static RequestPostProcessor faculty() {
        return loginAs("faculty@example.com", "FACULTY");
    }

    private static RequestPostProcessor unregisteredUser() {
        return loginAs("someone@example.com", "USER");
    }

    // ---------- Authentication ----------

    @Test
    void apiCallWithoutLoginReturns401Json() throws Exception {
        mockMvc.perform(get("/api/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Please log in to continue."));
    }

    @Test
    void currentUserEndpointReportsEachRole() throws Exception {
        mockMvc.perform(get("/api/me").with(admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("admin@example.com"))
                .andExpect(jsonPath("$.role").value("ADMIN"));

        mockMvc.perform(get("/api/me").with(faculty()))
                .andExpect(jsonPath("$.role").value("FACULTY"));

        mockMvc.perform(get("/api/me").with(unregisteredUser()))
                .andExpect(jsonPath("$.role").value("USER"));
    }

    // ---------- Admin role ----------

    @Test
    void adminCanListFaculty() throws Exception {
        when(facultyService.getAllFaculty()).thenReturn(List.of(
                new FacultyResponse(1, "Arun", "Sharma", "arun@example.com", "Professor")
        ));

        mockMvc.perform(get("/api/admin/faculty").with(admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].facultyId").value(1))
                .andExpect(jsonPath("$[0].firstName").value("Arun"));
    }

    @Test
    void adminCanViewCoursesOfSelectedFaculty() throws Exception {
        when(facultyService.getCoursesByFacultyId(1)).thenReturn(List.of(
                new CourseResponse(1, "CS301", "Database Management Systems", 4, 2026, "Term 1", 60)
        ));

        mockMvc.perform(get("/api/admin/faculty/1/courses").with(admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].courseCode").value("CS301"))
                .andExpect(jsonPath("$[0].term").value("Term 1"));
    }

    @Test
    void unknownFacultyReturns404() throws Exception {
        when(facultyService.getCoursesByFacultyId(99)).thenThrow(
                new ResourceNotFoundException("Faculty member with ID 99 not found"));

        mockMvc.perform(get("/api/admin/faculty/99/courses").with(admin()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Faculty member with ID 99 not found"));
    }

    @Test
    void nonNumericFacultyIdReturns400() throws Exception {
        mockMvc.perform(get("/api/admin/faculty/abc/courses").with(admin()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid value 'abc' for parameter 'facultyId'"));
    }

    @Test
    void adminCannotUseFacultyGradingEndpoints() throws Exception {
        mockMvc.perform(get("/api/faculty/courses").with(admin()))
                .andExpect(status().isForbidden());
    }

    // ---------- Faculty (normal user) role ----------

    @Test
    void facultyCanSeeOwnCourses() throws Exception {
        when(facultyService.getFacultyCourses(anyString())).thenReturn(List.of());

        mockMvc.perform(get("/api/faculty/courses").with(faculty()))
                .andExpect(status().isOk());
    }

    @Test
    void facultyCannotAccessAdminEndpoints() throws Exception {
        mockMvc.perform(get("/api/admin/faculty").with(faculty()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("You do not have permission to access this resource."));
    }

    @Test
    void unregisteredUserCannotAccessFacultyOrAdminData() throws Exception {
        mockMvc.perform(get("/api/faculty/courses").with(unregisteredUser()))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/faculty").with(unregisteredUser()))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/grades").with(unregisteredUser()))
                .andExpect(status().isForbidden());
    }

    // ---------- Validation and error handling ----------

    @Test
    void gradeUpdateWithoutCsrfTokenReturns403() throws Exception {
        mockMvc.perform(put(GRADE_URL).with(faculty())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"gradeId\": 1}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value(
                        "Invalid or missing CSRF token. Please refresh the page and try again."));
    }

    @Test
    void validGradeUpdateReturns204() throws Exception {
        mockMvc.perform(put(GRADE_URL).with(faculty()).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"gradeId\": 1, \"comments\": \"Well done\"}"))
                .andExpect(status().isNoContent());
    }

    @Test
    void gradeUpdateWithoutGradeIdReturns400() throws Exception {
        mockMvc.perform(put(GRADE_URL).with(faculty()).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"comments\": \"No grade\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Grade ID is required"));
    }

    @Test
    void tooLongCommentsReturn400() throws Exception {
        String longComment = "x".repeat(1001);

        mockMvc.perform(put(GRADE_URL).with(faculty()).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"gradeId\": 1, \"comments\": \"" + longComment + "\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Comments must be at most 1000 characters"));
    }

    @Test
    void malformedJsonReturns400() throws Exception {
        mockMvc.perform(put(GRADE_URL).with(faculty()).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{not json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Request body is missing or malformed"));
    }

    @Test
    void bulkGradeWithNoStudentsReturns400() throws Exception {
        mockMvc.perform(put("/api/faculty/courses/1/grades").with(faculty()).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentIds\": [], \"gradeId\": 1}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Select at least one student"));
    }
}
