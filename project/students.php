<?php
/**
 * Students Management API
 * Handles student CRUD operations
 */

require_once 'config.php';

$action = isset($_GET['action']) ? sanitize($_GET['action']) : '';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if ($action === 'get_all') {
        getAllStudents();
    } elseif ($action === 'get_by_id') {
        getStudentById();
    } elseif ($action === 'get_by_class') {
        getStudentsByClass();
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = isset($_POST['action']) ? sanitize($_POST['action']) : '';
    
    if ($action === 'create') {
        checkAdminRole();
        createStudent();
    } elseif ($action === 'update') {
        checkAdminRole();
        updateStudent();
    } elseif ($action === 'delete') {
        checkAdminRole();
        deleteStudent();
    }
}

/**
 * Get all students
 */
function getAllStudents() {
    global $conn;
    checkSession();
    
    $stmt = $conn->prepare("
        SELECT s.*, c.class_name, c.form_level
        FROM students s
        LEFT JOIN classes c ON s.class_id = c.class_id
        WHERE s.is_active = TRUE
        ORDER BY c.class_name, s.first_name, s.last_name
    ");
    
    $stmt->execute();
    $result = $stmt->get_result();
    
    $students = [];
    while ($row = $result->fetch_assoc()) {
        $students[] = $row;
    }
    
    echo json_encode([
        'success' => true,
        'students' => $students,
        'count' => count($students)
    ]);
    
    $stmt->close();
}

/**
 * Get student by ID
 */
function getStudentById() {
    global $conn;
    checkSession();
    
    $student_id = isset($_GET['student_id']) ? intval($_GET['student_id']) : 0;
    
    if ($student_id <= 0) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Invalid student ID'
        ]);
        return;
    }
    
    $stmt = $conn->prepare("
        SELECT s.*, c.class_name, c.form_level
        FROM students s
        LEFT JOIN classes c ON s.class_id = c.class_id
        WHERE s.student_id = ?
    ");
    
    $stmt->bind_param("i", $student_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'message' => 'Student not found'
        ]);
        $stmt->close();
        return;
    }
    
    $student = $result->fetch_assoc();
    
    echo json_encode([
        'success' => true,
        'student' => $student
    ]);
    
    $stmt->close();
}

/**
 * Get students by class
 */
function getStudentsByClass() {
    global $conn;
    checkSession();
    
    $class_id = isset($_GET['class_id']) ? intval($_GET['class_id']) : 0;
    
    if ($class_id <= 0) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Invalid class ID'
        ]);
        return;
    }
    
    $stmt = $conn->prepare("
        SELECT *
        FROM students
        WHERE class_id = ? AND is_active = TRUE
        ORDER BY first_name, last_name
    ");
    
    $stmt->bind_param("i", $class_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $students = [];
    while ($row = $result->fetch_assoc()) {
        $students[] = $row;
    }
    
    echo json_encode([
        'success' => true,
        'students' => $students,
        'count' => count($students)
    ]);
    
    $stmt->close();
}

/**
 * Create new student
 */
function createStudent() {
    global $conn;
    
    $student_number = isset($_POST['student_number']) ? sanitize($_POST['student_number']) : '';
    $first_name = isset($_POST['first_name']) ? sanitize($_POST['first_name']) : '';
    $last_name = isset($_POST['last_name']) ? sanitize($_POST['last_name']) : '';
    $date_of_birth = isset($_POST['date_of_birth']) ? sanitize($_POST['date_of_birth']) : '';
    $gender = isset($_POST['gender']) ? sanitize($_POST['gender']) : '';
    $class_id = isset($_POST['class_id']) ? intval($_POST['class_id']) : 0;
    $email = isset($_POST['email']) ? sanitize($_POST['email']) : '';
    $parent_name = isset($_POST['parent_name']) ? sanitize($_POST['parent_name']) : '';
    $parent_phone = isset($_POST['parent_phone']) ? sanitize($_POST['parent_phone']) : '';
    
    // Validate
    if (empty($student_number) || empty($first_name) || empty($last_name) || $class_id <= 0) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Required fields missing'
        ]);
        return;
    }
    
    // Check for duplicate student number
    $stmt = $conn->prepare("SELECT student_id FROM students WHERE student_number = ?");
    $stmt->bind_param("s", $student_number);
    $stmt->execute();
    
    if ($stmt->get_result()->num_rows > 0) {
        http_response_code(409);
        echo json_encode([
            'success' => false,
            'message' => 'Student number already exists'
        ]);
        $stmt->close();
        return;
    }
    $stmt->close();
    
    $stmt = $conn->prepare("
        INSERT INTO students (student_number, first_name, last_name, date_of_birth, gender, class_id, email, parent_name, parent_phone)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    
    $stmt->bind_param("sssssss", $student_number, $first_name, $last_name, $date_of_birth, $gender, $class_id, $email, $parent_name, $parent_phone);
    
    if ($stmt->execute()) {
        $student_id = $conn->insert_id;
        logAction($_SESSION['user_id'], 'Student created', 'students', $student_id, null, $student_number);
        
        echo json_encode([
            'success' => true,
            'message' => 'Student created successfully',
            'student_id' => $student_id
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Error creating student: ' . $conn->error
        ]);
    }
    
    $stmt->close();
}

/**
 * Update student
 */
function updateStudent() {
    global $conn;
    
    $student_id = isset($_POST['student_id']) ? intval($_POST['student_id']) : 0;
    $first_name = isset($_POST['first_name']) ? sanitize($_POST['first_name']) : '';
    $last_name = isset($_POST['last_name']) ? sanitize($_POST['last_name']) : '';
    $email = isset($_POST['email']) ? sanitize($_POST['email']) : '';
    $parent_name = isset($_POST['parent_name']) ? sanitize($_POST['parent_name']) : '';
    $parent_phone = isset($_POST['parent_phone']) ? sanitize($_POST['parent_phone']) : '';
    
    if ($student_id <= 0) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Invalid student ID'
        ]);
        return;
    }
    
    $stmt = $conn->prepare("
        UPDATE students 
        SET first_name = ?, last_name = ?, email = ?, parent_name = ?, parent_phone = ?
        WHERE student_id = ?
    ");
    
    $stmt->bind_param("sssssi", $first_name, $last_name, $email, $parent_name, $parent_phone, $student_id);
    
    if ($stmt->execute()) {
        logAction($_SESSION['user_id'], 'Student updated', 'students', $student_id, null, null);
        
        echo json_encode([
            'success' => true,
            'message' => 'Student updated successfully'
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Error updating student: ' . $conn->error
        ]);
    }
    
    $stmt->close();
}

/**
 * Delete student
 */
function deleteStudent() {
    global $conn;
    
    $student_id = isset($_POST['student_id']) ? intval($_POST['student_id']) : 0;
    
    if ($student_id <= 0) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Invalid student ID'
        ]);
        return;
    }
    
    $stmt = $conn->prepare("UPDATE students SET is_active = FALSE WHERE student_id = ?");
    $stmt->bind_param("i", $student_id);
    
    if ($stmt->execute()) {
        logAction($_SESSION['user_id'], 'Student deleted', 'students', $student_id, null, null);
        
        echo json_encode([
            'success' => true,
            'message' => 'Student deleted successfully'
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Error deleting student: ' . $conn->error
        ]);
    }
    
    $stmt->close();
}

?>
