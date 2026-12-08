-- =============================================================
-- Academic ERP - Implementation design (3 of 3): insert_academic_erp.sql
-- Sample data. Parent tables are filled before child tables so every
-- foreign key already exists when it is referenced.
--
-- Roles:
--   * Faculty (normal user) = any email in the employees table.
--   * Admin = an email listed in the ADMIN_EMAILS environment variable
--     (see application.yaml). Admin accounts are NOT stored in this table.
-- =============================================================

USE academic_erp;

INSERT INTO grades (grade_id, letter_grade, grade_points, comment) VALUES
    (1, 'A',  4.00, 'Outstanding'),
    (2, 'A-', 3.70, 'Excellent'),
    (3, 'B+', 3.40, 'Very Good'),
    (4, 'B',  3.00, 'Good'),
    (5, 'B-', 2.70, 'Above Average'),
    (6, 'C+', 2.40, 'Average'),
    (7, 'C',  2.00, 'Satisfactory'),
    (8, 'D',  1.00, 'Pass'),
    (9, 'F',  0.00, 'Fail');

-- Faculty logins: replace these emails with the Google accounts you demo with.
-- Employee 3 teaches no course, to show the empty state on the admin page.
INSERT INTO employees (employee_id, first_name, last_name, email, title, photograph_path, department) VALUES
    (1, 'Arun',  'Sharma', 'adapasanvi18@gmail.com',        'Professor',           NULL, NULL),
    (2, 'Priya', 'Rao',    'chepurilalithambica@gmail.com', 'Associate Professor', NULL, NULL),
    (3, 'Meera', 'Iyer',   'meera.iyer@example.com',        'Assistant Professor', NULL, NULL);

INSERT INTO courses (course_id, course_code, name, description, year, term, faculty, credits, capacity) VALUES
    (1, 'CS301', 'Database Management Systems', 'Database concepts and SQL',       2026, 'Term 1', NULL, 4, 60),
    (2, 'CS302', 'Software Engineering',        'Software development principles', 2026, 'Term 1', NULL, 4, 50),
    (3, 'CS303', 'Computer Networks',           'Networking fundamentals',         2026, 'Term 1', NULL, 4, 60);

INSERT INTO students (student_id, roll_number, first_name, last_name, email, photograph_path, cgpa, total_credits, graduation_year, domain, specialisation, placement_id) VALUES
    (1, '2026CS001', 'Rahul', 'Kumar', 'lalithambicachepuri18@gmail.com', NULL, 3.50, 40, 2028, NULL, NULL, NULL),
    (2, '2026CS002', 'Sneha', 'Reddy', 'sneha@iiitb.ac.in',               NULL, 3.40, 42, 2028, NULL, NULL, NULL),
    (3, '2026CS003', 'Amit',  'Verma', 'amit@iiitb.ac.in',                NULL, 2.60, 38, 2028, NULL, NULL, NULL),
    (4, '2026CS004', 'Neha',  'Shah',  'neha@iiitb.ac.in',                NULL, 2.92, 41, 2028, NULL, NULL, NULL),
    (5, '2026CS005', 'Kiran', 'Das',   'kiran@iiitb.ac.in',               NULL, 3.80, 39, 2028, NULL, NULL, NULL);

-- Arun Sharma teaches CS301 and CS302; Priya Rao teaches CS303
INSERT INTO faculty_courses (id, faculty, course_id) VALUES
    (1, 1, 1),
    (2, 1, 2),
    (3, 2, 3);

-- Enrollments start ungraded; faculty assign grades through the application
INSERT INTO student_courses (id, student_id, course_id, grade_id, comments) VALUES
    (1, 1, 1, NULL, NULL),
    (2, 2, 1, NULL, NULL),
    (3, 3, 1, NULL, NULL),
    (4, 4, 2, NULL, NULL),
    (5, 5, 2, NULL, NULL),
    (6, 1, 3, NULL, NULL);
