<?php
/**
 * Classes API - Final Fixed Version
 */
require_once 'config.php';

$action = isset($_GET['action']) ? sanitize($_GET['action']) : '';

// ── Only handle get_all for now ───────────────────────────────────────────
if ($action === 'get_all') {
    getAllClasses();
} elseif ($action === 'get_by_id') {
    getClassById();
} else {
    echo json_encode(['success' => false, 'message' => 'Unknown action: ' . $action]);
}

function getAllClasses() {
    global $conn;

    // ── Check session manually (better error messages) ────────────────────
    if (!isset($_SESSION['user_id'])) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'message' => 'Session expired. Please log in again.',
            'redirect' => 'index.html'
        ]);
        return;
    }

    // ── Query without LEFT JOIN first (avoids join issues) ────────────────
    $sql = "SELECT class_id, class_name, form_level, capacity,
                   COALESCE(stream,'') as stream,
                   is_active,
                   class_teacher_id
            FROM classes
            WHERE is_active = TRUE
            ORDER BY form_level, class_name";

    $result = $conn->query($sql);

    if (!$result) {
        echo json_encode([
            'success' => false,
            'message' => 'Query error: ' . $conn->error
        ]);
        return;
    }

    $classes = [];
    while ($row = $result->fetch_assoc()) {
        // Get teacher name separately to avoid join issues
        $teacher_name = 'Not Assigned';
        if (!empty($row['class_teacher_id'])) {
            $tid    = intval($row['class_teacher_id']);
            $tres   = $conn->query("SELECT full_name FROM users WHERE user_id = $tid LIMIT 1");
            if ($tres && $tres->num_rows > 0) {
                $teacher_name = $tres->fetch_assoc()['full_name'];
            }
        }
        $row['teacher_name'] = $teacher_name;
        $classes[] = $row;
    }

    echo json_encode([
        'success' => true,
        'classes' => $classes,
        'count'   => count($classes)
    ]);
}

function getClassById() {
    global $conn;

    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Unauthorized']);
        return;
    }

    $class_id = intval($_GET['class_id'] ?? 0);
    if ($class_id <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid class ID']);
        return;
    }

    $result = $conn->query("SELECT * FROM classes WHERE class_id = $class_id LIMIT 1");
    if ($result && $result->num_rows > 0) {
        echo json_encode(['success' => true, 'class' => $result->fetch_assoc()]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Class not found']);
    }
}
?>