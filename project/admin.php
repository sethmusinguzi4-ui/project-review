<?php
/**
 * Administration API
 * Handles admin-specific operations
 */

require_once 'config.php';

checkAdminRole();

$action = isset($_GET['action']) ? sanitize($_GET['action']) : '';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if ($action === 'get_users') {
        getUsers();
    } elseif ($action === 'get_system_logs') {
        getSystemLogs();
    } elseif ($action === 'get_statistics') {
        getSystemStatistics();
    }
}

/**
 * Get all users
 */
function getUsers() {
    global $conn;
    
    $stmt = $conn->prepare("
        SELECT user_id, username, email, full_name, role, department, phone, is_active, created_at
        FROM users
        ORDER BY created_at DESC
    ");
    
    $stmt->execute();
    $result = $stmt->get_result();
    
    $users = [];
    while ($row = $result->fetch_assoc()) {
        $users[] = $row;
    }
    
    echo json_encode([
        'success' => true,
        'users' => $users,
        'count' => count($users)
    ]);
    
    $stmt->close();
}

/**
 * Get system logs
 */
function getSystemLogs() {
    global $conn;
    
    $limit = isset($_GET['limit']) ? intval($_GET['limit']) : 100;
    
    $stmt = $conn->prepare("
        SELECT l.*, u.full_name, u.username
        FROM system_logs l
        LEFT JOIN users u ON l.user_id = u.user_id
        ORDER BY l.timestamp DESC
        LIMIT ?
    ");
    
    $stmt->bind_param("i", $limit);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $logs = [];
    while ($row = $result->fetch_assoc()) {
        $logs[] = $row;
    }
    
    echo json_encode([
        'success' => true,
        'logs' => $logs,
        'count' => count($logs)
    ]);
    
    $stmt->close();
}

/**
 * Get system statistics
 */
function getSystemStatistics() {
    global $conn;
    
    $stats = [];
    
    // Total users
    $result = $conn->query("SELECT COUNT(*) as count FROM users WHERE is_active = TRUE");
    $stats['total_users'] = $result->fetch_assoc()['count'];
    
    // Total teachers
    $result = $conn->query("SELECT COUNT(*) as count FROM users WHERE role = 'teacher' AND is_active = TRUE");
    $stats['total_teachers'] = $result->fetch_assoc()['count'];
    
    // Total classes
    $result = $conn->query("SELECT COUNT(*) as count FROM classes WHERE is_active = TRUE");
    $stats['total_classes'] = $result->fetch_assoc()['count'];
    
    // Total students
    $result = $conn->query("SELECT COUNT(*) as count FROM students WHERE is_active = TRUE");
    $stats['total_students'] = $result->fetch_assoc()['count'];
    
    // Total attendance records
    $result = $conn->query("SELECT COUNT(*) as count FROM attendance_records");
    $stats['total_attendance_records'] = $result->fetch_assoc()['count'];
    
    // Today's attendance
    $today = date('Y-m-d');
    $result = $conn->query("SELECT COUNT(*) as count FROM attendance_records WHERE attendance_date = '$today'");
    $stats['today_attendance_records'] = $result->fetch_assoc()['count'];
    
    echo json_encode([
        'success' => true,
        'statistics' => $stats
    ]);
}

?>
