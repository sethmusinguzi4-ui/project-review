<?php
/**
 * Authentication Module
 * Handles user login and logout
 */

require_once 'config.php';

$action = isset($_GET['action']) ? sanitize($_GET['action']) : '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = isset($_POST['action']) ? sanitize($_POST['action']) : '';
    
    if ($action === 'login') {
        handleLogin();
    } elseif ($action === 'logout') {
        handleLogout();
    } elseif ($action === 'register') {
        handleRegister();
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'check_session') {
    checkSessionStatus();
}

/**
 * Handle user login
 */
function handleLogin() {
    global $conn;
    
    $username = isset($_POST['username']) ? sanitize($_POST['username']) : '';
    $password = isset($_POST['password']) ? $_POST['password'] : '';
    
    if (empty($username) || empty($password)) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Username and password are required'
        ]);
        return;
    }
    
    // Query user from database
    $stmt = $conn->prepare("SELECT user_id, username, full_name, email, role, department, is_active FROM users WHERE username = ? AND password = MD5(?)");
    
    if (!$stmt) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $conn->error
        ]);
        return;
    }
    
    $stmt->bind_param("ss", $username, $password);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'message' => 'Invalid username or password'
        ]);
        logAction(0, 'Failed login attempt', 'users', null, 'username: ' . $username, null);
        $stmt->close();
        return;
    }
    
    $user = $result->fetch_assoc();
    
    if (!$user['is_active']) {
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'message' => 'Account is inactive'
        ]);
        $stmt->close();
        return;
    }
    
    // Set session
    $_SESSION['user_id'] = $user['user_id'];
    $_SESSION['username'] = $user['username'];
    $_SESSION['full_name'] = $user['full_name'];
    $_SESSION['email'] = $user['email'];
    $_SESSION['role'] = $user['role'];
    $_SESSION['department'] = $user['department'];
    $_SESSION['login_time'] = time();
    
    logAction($user['user_id'], 'User login successful', 'users', $user['user_id'], null, null);
    
    echo json_encode([
        'success' => true,
        'message' => 'Login successful',
        'user' => [
            'user_id' => $user['user_id'],
            'username' => $user['username'],
            'full_name' => $user['full_name'],
            'email' => $user['email'],
            'role' => $user['role'],
            'department' => $user['department']
        ]
    ]);
    
    $stmt->close();
}

/**
 * Handle user logout
 */
function handleLogout() {
    $user_id = $_SESSION['user_id'] ?? 0;
    logAction($user_id, 'User logout', 'users', $user_id, null, null);
    
    // Destroy session
    session_destroy();
    
    echo json_encode([
        'success' => true,
        'message' => 'Logged out successfully'
    ]);
}

/**
 * Handle user registration (Admin only)
 */
function handleRegister() {
    global $conn;
    
    checkAdminRole();
    
    $username = isset($_POST['username']) ? sanitize($_POST['username']) : '';
    $password = isset($_POST['password']) ? $_POST['password'] : '';
    $email = isset($_POST['email']) ? sanitize($_POST['email']) : '';
    $full_name = isset($_POST['full_name']) ? sanitize($_POST['full_name']) : '';
    $role = isset($_POST['role']) ? sanitize($_POST['role']) : 'teacher';
    $department = isset($_POST['department']) ? sanitize($_POST['department']) : '';
    $phone = isset($_POST['phone']) ? sanitize($_POST['phone']) : '';
    
    // Validate
    if (empty($username) || empty($password) || empty($email) || empty($full_name)) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'All required fields must be filled'
        ]);
        return;
    }
    
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Invalid email format'
        ]);
        return;
    }
    
    // Check if username exists
    $stmt = $conn->prepare("SELECT user_id FROM users WHERE username = ?");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    
    if ($stmt->get_result()->num_rows > 0) {
        http_response_code(409);
        echo json_encode([
            'success' => false,
            'message' => 'Username already exists'
        ]);
        $stmt->close();
        return;
    }
    $stmt->close();
    
    // Check if email exists
    $stmt = $conn->prepare("SELECT user_id FROM users WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    
    if ($stmt->get_result()->num_rows > 0) {
        http_response_code(409);
        echo json_encode([
            'success' => false,
            'message' => 'Email already exists'
        ]);
        $stmt->close();
        return;
    }
    $stmt->close();
    
    // Insert new user
    $stmt = $conn->prepare("INSERT INTO users (username, password, email, full_name, role, department, phone) VALUES (?, MD5(?), ?, ?, ?, ?, ?)");
    $stmt->bind_param("sssssss", $username, $password, $email, $full_name, $role, $department, $phone);
    
    if ($stmt->execute()) {
        $user_id = $conn->insert_id;
        logAction($_SESSION['user_id'], 'New user registered', 'users', $user_id, null, 'username: ' . $username);
        
        echo json_encode([
            'success' => true,
            'message' => 'User registered successfully',
            'user_id' => $user_id
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Error creating user: ' . $conn->error
        ]);
    }
    $stmt->close();
}

/**
 * Check current session status
 */
function checkSessionStatus() {
    if (isset($_SESSION['user_id'])) {
        echo json_encode([
            'success' => true,
            'logged_in' => true,
            'user' => [
                'user_id' => $_SESSION['user_id'],
                'username' => $_SESSION['username'],
                'full_name' => $_SESSION['full_name'],
                'role' => $_SESSION['role'],
                'department' => $_SESSION['department']
            ]
        ]);
    } else {
        echo json_encode([
            'success' => true,
            'logged_in' => false
        ]);
    }
}

?>
