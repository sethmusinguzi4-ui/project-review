<?php
/**
 * Bishop Comboni College Attendance Management System
 * Database Configuration File
 */
// Session configuration

ini_set('session.gc_maxlifetime', 3600); // 1 hour
session_start();

// Database Configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', ''); // Change this to your MySQL password
define('DB_NAME', 'attendance_system');

// Create connection
$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

// Check connection
if ($conn->connect_error) {
    die(json_encode([
        'success' => false,
        'message' => 'Database connection failed: ' . $conn->connect_error
    ]));
}

// Set charset to UTF-8
$conn->set_charset("utf8");

// Error reporting (disable in production)
error_reporting(E_ALL);
ini_set('display_errors', 1);



// CORS Headers (if needed for API calls)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

// Function to log system actions
function logAction($user_id, $action, $table_name = null, $record_id = null, $old_value = null, $new_value = null) {
    global $conn;
    $ip_address = $_SERVER['REMOTE_ADDR'] ?? 'Unknown';
    
    $stmt = $conn->prepare("INSERT INTO system_logs (user_id, action, table_name, record_id, old_value, new_value, ip_address) 
                           VALUES (?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ississs", $user_id, $action, $table_name, $record_id, $old_value, $new_value, $ip_address);
    $stmt->execute();
    $stmt->close();
}

// Function to sanitize input
function sanitize($data) {
    global $conn;
    return $conn->real_escape_string(htmlspecialchars(trim($data)));
}

// Function to check user session
function checkSession() {
    if (!isset($_SESSION['user_id']) || !isset($_SESSION['role'])) {
        http_response_code(401);
        die(json_encode([
            'success' => false,
            'message' => 'Unauthorized access'
        ]));
    }
}

// Function to check admin role
function checkAdminRole() {
    checkSession();
    if ($_SESSION['role'] !== 'admin') {
        http_response_code(403);
        die(json_encode([
            'success' => false,
            'message' => 'Admin access required'
        ]));
    }
}

?>
