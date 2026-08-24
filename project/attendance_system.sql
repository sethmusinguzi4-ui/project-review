-- Bishop Comboni College Attendance Management System
-- Database Schema

CREATE DATABASE IF NOT EXISTS attendance_system;
USE attendance_system;

-- =====================================================
-- USERS TABLE (Teachers and Administrators)
-- =====================================================
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- Password hashing recommended (bcrypt)
    email VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('teacher', 'admin') NOT NULL,
    department VARCHAR(100),
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_role (role),
    INDEX idx_username (username)
);

-- =====================================================
-- CLASSES TABLE
-- =====================================================
CREATE TABLE classes (
    class_id INT PRIMARY KEY AUTO_INCREMENT,
    class_name VARCHAR(50) NOT NULL, -- e.g., 'S1A', 'S4B'
    form_level VARCHAR(20) NOT NULL, -- Senior 1, Senior 2, etc.
    class_teacher_id INT,
    capacity INT DEFAULT 50,
    stream VARCHAR(50), -- Science, Arts, etc.
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (class_teacher_id) REFERENCES users(user_id),
    INDEX idx_form_level (form_level),
    INDEX idx_class_name (class_name)
);

-- =====================================================
-- STUDENTS TABLE
-- =====================================================
CREATE TABLE students (
    student_id INT PRIMARY KEY AUTO_INCREMENT,
    student_number VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    date_of_birth DATE,
    gender ENUM('M', 'F') NOT NULL,
    class_id INT NOT NULL,
    email VARCHAR(100),
    phone_number VARCHAR(20),
    parent_phone VARCHAR(20),
    parent_name VARCHAR(100),
    date_enrolled DATE DEFAULT CURDATE(),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES classes(class_id),
    INDEX idx_student_number (student_number),
    INDEX idx_class_id (class_id),
    UNIQUE KEY unique_student_class (student_number, class_id)
);

-- =====================================================
-- ATTENDANCE_RECORDS TABLE
-- =====================================================
CREATE TABLE attendance_records (
    attendance_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    class_id INT NOT NULL,
    attendance_date DATE NOT NULL,
    status ENUM('Present', 'Absent', 'Late', 'Excused', 'Medical Leave') NOT NULL DEFAULT 'Absent',
    recorded_by INT, -- user_id of teacher who recorded
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (class_id) REFERENCES classes(class_id),
    FOREIGN KEY (recorded_by) REFERENCES users(user_id),
    UNIQUE KEY unique_attendance (student_id, class_id, attendance_date),
    INDEX idx_attendance_date (attendance_date),
    INDEX idx_student_id (student_id),
    INDEX idx_class_id (class_id)
);

-- =====================================================
-- ACADEMIC_TERMS TABLE
-- =====================================================
CREATE TABLE academic_terms (
    term_id INT PRIMARY KEY AUTO_INCREMENT,
    term_name VARCHAR(50) NOT NULL, -- Term 1, Term 2, etc.
    academic_year VARCHAR(10) NOT NULL, -- 2024/2025
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_term (term_name, academic_year),
    INDEX idx_academic_year (academic_year)
);

-- =====================================================
-- CLASS_SCHEDULE TABLE (Optional but useful)
-- =====================================================
CREATE TABLE class_schedule (
    schedule_id INT PRIMARY KEY AUTO_INCREMENT,
    class_id INT NOT NULL,
    day_of_week ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday') NOT NULL,
    time_start TIME NOT NULL,
    time_end TIME NOT NULL,
    subject VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES classes(class_id),
    INDEX idx_class_id (class_id)
);

-- =====================================================
-- ATTENDANCE_REPORTS TABLE (For archival)
-- =====================================================
CREATE TABLE attendance_reports (
    report_id INT PRIMARY KEY AUTO_INCREMENT,
    report_date DATE NOT NULL,
    class_id INT,
    generated_by INT,
    report_type ENUM('daily', 'weekly', 'monthly', 'term') NOT NULL,
    total_students INT,
    present_count INT,
    absent_count INT,
    late_count INT,
    excused_count INT,
    file_path VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES classes(class_id),
    FOREIGN KEY (generated_by) REFERENCES users(user_id),
    INDEX idx_report_date (report_date),
    INDEX idx_class_id (class_id)
);

-- =====================================================
-- SYSTEM_LOGS TABLE (For audit trail)
-- =====================================================
CREATE TABLE system_logs (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(255) NOT NULL,
    table_name VARCHAR(50),
    record_id INT,
    old_value TEXT,
    new_value TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(50),
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    INDEX idx_timestamp (timestamp),
    INDEX idx_user_id (user_id)
);

-- =====================================================
-- CREATE SAMPLE DATA
-- =====================================================

-- Insert sample admin user
INSERT INTO users (username, password, email, full_name, role, department, phone, is_active)
VALUES ('admin', MD5('admin123'), 'admin@comboni.ug', 'System Administrator', 'admin', 'Administration', '+256701234567', TRUE);

-- Insert sample teachers
INSERT INTO users (username, password, email, full_name, role, department, phone, is_active)
VALUES 
('mbalozi', MD5('teacher123'), 'mbalozi@comboni.ug', 'Mr. Balozi Musa', 'teacher', 'Sciences', '+256702234567', TRUE),
('nakacwa', MD5('teacher123'), 'nakacwa@comboni.ug', 'Mrs. Nakacwa Sarah', 'teacher', 'Languages', '+256703234567', TRUE),
('kabugo', MD5('teacher123'), 'kabugo@comboni.ug', 'Dr. Kabugo John', 'teacher', 'Sciences', '+256704234567', TRUE),
('ssali', MD5('teacher123'), 'ssali@comboni.ug', 'Mr. Ssali Robert', 'teacher', 'Arts', '+256705234567', TRUE);

-- Insert sample classes
INSERT INTO classes (class_name, form_level, class_teacher_id, capacity, stream, is_active)
VALUES 
('S1A', 'Senior 1', 2, 48, 'Mixed', TRUE),
('S1B', 'Senior 1', 3, 50, 'Mixed', TRUE),
('S2A', 'Senior 2', 4, 46, 'Mixed', TRUE),
('S3A', 'Senior 3', 5, 45, 'Science', TRUE),
('S4A', 'Senior 4', 2, 42, 'Science', TRUE);

-- Insert sample students (20 students across classes)
INSERT INTO students (student_number, first_name, last_name, date_of_birth, gender, class_id, email, parent_phone, parent_name)
VALUES 
('STU001', 'Katongole', 'David', '2008-03-15', 'M', 1, 'david.katongole@student.ug', '+256701111111', 'Katongole Senior'),
('STU002', 'Nambi', 'Grace', '2008-05-22', 'F', 1, 'grace.nambi@student.ug', '+256702111111', 'Nambi Patricia'),
('STU003', 'Mukasa', 'Stephen', '2008-07-10', 'M', 1, 'stephen.mukasa@student.ug', '+256703111111', 'Mukasa James'),
('STU004', 'Nanteza', 'Dorothy', '2008-04-18', 'F', 1, 'dorothy.nanteza@student.ug', '+256704111111', 'Nanteza Rose'),
('STU005', 'Kigozi', 'Peter', '2008-06-25', 'M', 1, 'peter.kigozi@student.ug', '+256705111111', 'Kigozi Samuel'),
('STU006', 'Ssemanda', 'Faith', '2007-02-14', 'F', 2, 'faith.ssemanda@student.ug', '+256706111111', 'Ssemanda Agnes'),
('STU007', 'Okidi', 'Paul', '2007-08-30', 'M', 2, 'paul.okidi@student.ug', '+256707111111', 'Okidi Joseph'),
('STU008', 'Namutebi', 'Joy', '2007-01-12', 'F', 2, 'joy.namutebi@student.ug', '+256708111111', 'Namutebi Mary'),
('STU009', 'Kiprotich', 'Daniel', '2006-11-05', 'M', 3, 'daniel.kiprotich@student.ug', '+256709111111', 'Kiprotich Moses'),
('STU010', 'Apio', 'Helen', '2006-09-22', 'F', 3, 'helen.apio@student.ug', '+256710111111', 'Apio Elizabeth'),
('STU011', 'Nkumba', 'Simon', '2005-03-08', 'M', 4, 'simon.nkumba@student.ug', '+256711111111', 'Nkumba George'),
('STU012', 'Nalwoga', 'Susan', '2005-07-19', 'F', 4, 'susan.nalwoga@student.ug', '+256712111111', 'Nalwoga Catherine'),
('STU013', 'Kabanda', 'Andrew', '2004-05-30', 'M', 5, 'andrew.kabanda@student.ug', '+256713111111', 'Kabanda Henry'),
('STU014', 'Nantume', 'Victoria', '2004-10-11', 'F', 5, 'victoria.nantume@student.ug', '+256714111111', 'Nantume Frances'),
('STU015', 'Walubiri', 'Charles', '2008-02-28', 'M', 1, 'charles.walubiri@student.ug', '+256715111111', 'Walubiri William'),
('STU016', 'Achayo', 'Rebecca', '2008-06-09', 'F', 2, 'rebecca.achayo@student.ug', '+256716111111', 'Achayo Hannah'),
('STU017', 'Sentamu', 'Michael', '2007-12-03', 'M', 3, 'michael.sentamu@student.ug', '+256717111111', 'Sentamu Thomas'),
('STU018', 'Nakabuule', 'Alice', '2006-04-14', 'F', 4, 'alice.nakabuule@student.ug', '+256718111111', 'Nakabuule Margaret'),
('STU019', 'Mwase', 'Isaac', '2005-01-25', 'M', 5, 'isaac.mwase@student.ug', '+256719111111', 'Mwase Martin'),
('STU020', 'Nabukenya', 'Prossy', '2008-08-16', 'F', 1, 'prossy.nabukenya@student.ug', '+256720111111', 'Nabukenya Viola');

-- Insert academic terms
INSERT INTO academic_terms (term_name, academic_year, start_date, end_date, is_active)
VALUES 
('Term 1', '2025/2026', '2025-02-03', '2025-04-18', FALSE),
('Term 2', '2025/2026', '2025-05-12', '2025-08-22', FALSE),
('Term 3', '2025/2026', '2025-09-08', '2025-11-28', TRUE);

-- Insert class schedule
INSERT INTO class_schedule (class_id, day_of_week, time_start, time_end, subject)
VALUES 
(1, 'Monday', '08:00:00', '12:30:00', 'Mathematics'),
(1, 'Tuesday', '08:00:00', '12:30:00', 'English'),
(1, 'Wednesday', '08:00:00', '12:30:00', 'Science'),
(2, 'Monday', '08:00:00', '12:30:00', 'History'),
(2, 'Tuesday', '08:00:00', '12:30:00', 'Geography'),
(3, 'Wednesday', '08:00:00', '12:30:00', 'Chemistry');

-- Insert sample attendance records for today
INSERT INTO attendance_records (student_id, class_id, attendance_date, status, recorded_by, notes)
VALUES 
(1, 1, CURDATE(), 'Present', 2, NULL),
(2, 1, CURDATE(), 'Present', 2, NULL),
(3, 1, CURDATE(), 'Late', 2, 'Arrived 10 minutes late'),
(4, 1, CURDATE(), 'Absent', 2, NULL),
(5, 1, CURDATE(), 'Excused', 2, 'Medical appointment'),
(6, 2, CURDATE(), 'Present', 3, NULL),
(7, 2, CURDATE(), 'Absent', 3, NULL),
(8, 2, CURDATE(), 'Present', 3, NULL),
(9, 3, CURDATE(), 'Present', 4, NULL),
(10, 3, CURDATE(), 'Present', 4, NULL),
(11, 4, CURDATE(), 'Present', 2, NULL),
(12, 4, CURDATE(), 'Present', 2, NULL),
(13, 5, CURDATE(), 'Present', 2, NULL),
(14, 5, CURDATE(), 'Absent', 2, NULL),
(15, 1, CURDATE(), 'Present', 2, NULL),
(16, 2, CURDATE(), 'Present', 3, NULL),
(17, 3, CURDATE(), 'Late', 4, NULL),
(18, 4, CURDATE(), 'Present', 2, NULL),
(19, 5, CURDATE(), 'Absent', 2, NULL),
(20, 1, CURDATE(), 'Present', 2, NULL);

-- Insert sample attendance reports
INSERT INTO attendance_reports (report_date, class_id, generated_by, report_type, total_students, present_count, absent_count, late_count, excused_count)
VALUES 
(CURDATE(), 1, 2, 'daily', 5, 4, 0, 0, 1),
(CURDATE(), 2, 3, 'daily', 3, 2, 1, 0, 0),
(CURDATE(), 3, 4, 'daily', 2, 2, 0, 1, 0),
(CURDATE(), 4, 2, 'daily', 2, 2, 0, 0, 0),
(CURDATE(), 5, 2, 'daily', 2, 1, 1, 0, 0);

-- Add index on frequently queried columns
CREATE INDEX idx_attendance_student_class_date ON attendance_records(student_id, class_id, attendance_date);
CREATE INDEX idx_attendance_class_date ON attendance_records(class_id, attendance_date);
