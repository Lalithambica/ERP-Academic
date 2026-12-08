-- =============================================================
-- Academic ERP - Implementation design (1 of 3): create_academic_erp.sql
-- Creates the database and the tables used by the grading module.
-- Primary keys and unique keys are declared here; foreign keys are
-- added separately in alter_academic_erp.sql.
-- Run order: create_academic_erp.sql -> alter_academic_erp.sql -> insert_academic_erp.sql
-- =============================================================

CREATE DATABASE IF NOT EXISTS academic_erp;
USE academic_erp;

-- Faculty members (Employees in the ERP design)
CREATE TABLE employees (
    employee_id     INT          NOT NULL AUTO_INCREMENT,
    first_name      VARCHAR(100),
    last_name       VARCHAR(100),
    email           VARCHAR(255) NOT NULL,
    title           VARCHAR(100),
    photograph_path VARCHAR(500),
    department      INT,
    CONSTRAINT pk_employees PRIMARY KEY (employee_id),
    CONSTRAINT uq_employees_email UNIQUE (email)
);

CREATE TABLE courses (
    course_id   INT          NOT NULL AUTO_INCREMENT,
    course_code VARCHAR(50)  NOT NULL,
    name        VARCHAR(255),
    description TEXT,
    year        INT,
    term        VARCHAR(50),
    faculty     INT,
    credits     INT,
    capacity    INT,
    CONSTRAINT pk_courses PRIMARY KEY (course_id),
    CONSTRAINT uq_courses_course_code UNIQUE (course_code)
);

CREATE TABLE students (
    student_id      INT          NOT NULL AUTO_INCREMENT,
    roll_number     VARCHAR(50)  NOT NULL,
    first_name      VARCHAR(100),
    last_name       VARCHAR(100),
    email           VARCHAR(255) NOT NULL,
    photograph_path VARCHAR(500),
    cgpa            DECIMAL(4,2),
    total_credits   INT,
    graduation_year INT,
    domain          INT,
    specialisation  INT,
    placement_id    INT,
    CONSTRAINT pk_students PRIMARY KEY (student_id),
    CONSTRAINT uq_students_roll_number UNIQUE (roll_number),
    CONSTRAINT uq_students_email UNIQUE (email)
);

-- Grade scale (A, A-, B+, ...)
CREATE TABLE grades (
    grade_id     INT          NOT NULL AUTO_INCREMENT,
    letter_grade VARCHAR(10),
    grade_points DECIMAL(4,2),
    comment      TEXT,
    CONSTRAINT pk_grades PRIMARY KEY (grade_id)
);

-- Which faculty member teaches which course (many-to-many)
CREATE TABLE faculty_courses (
    id        INT NOT NULL AUTO_INCREMENT,
    faculty   INT NOT NULL,
    course_id INT NOT NULL,
    CONSTRAINT pk_faculty_courses PRIMARY KEY (id)
);

-- Which student is enrolled in which course, with the grade (many-to-many)
CREATE TABLE student_courses (
    id         INT  NOT NULL AUTO_INCREMENT,
    student_id INT  NOT NULL,
    course_id  INT  NOT NULL,
    grade_id   INT,
    comments   TEXT,
    CONSTRAINT pk_student_courses PRIMARY KEY (id)
);
