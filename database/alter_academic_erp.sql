-- =============================================================
-- Academic ERP - Implementation design (2 of 3): alter_academic_erp.sql
-- Adds the foreign keys (relationships) and the composite unique keys
-- after all tables exist, so tables can be created in any order.
-- =============================================================

USE academic_erp;

-- A faculty member can teach many courses; a course can have many faculty
ALTER TABLE faculty_courses
    ADD CONSTRAINT fk_faculty_courses_employee
        FOREIGN KEY (faculty) REFERENCES employees (employee_id),
    ADD CONSTRAINT fk_faculty_courses_course
        FOREIGN KEY (course_id) REFERENCES courses (course_id),
    ADD CONSTRAINT uq_faculty_courses_faculty_course
        UNIQUE (faculty, course_id);

-- A student can take many courses; each enrollment has at most one grade
ALTER TABLE student_courses
    ADD CONSTRAINT fk_student_courses_student
        FOREIGN KEY (student_id) REFERENCES students (student_id),
    ADD CONSTRAINT fk_student_courses_course
        FOREIGN KEY (course_id) REFERENCES courses (course_id),
    ADD CONSTRAINT fk_student_courses_grade
        FOREIGN KEY (grade_id) REFERENCES grades (grade_id),
    ADD CONSTRAINT uq_student_courses_student_course
        UNIQUE (student_id, course_id);
