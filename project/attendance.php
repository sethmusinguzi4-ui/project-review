<?php
/**
 * Attendance Management API - Fixed Version
 */
require_once 'config.php';

$action = isset($_GET['action']) ? sanitize($_GET['action']) : '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input  = json_decode(file_get_contents('php://input'), true);
    $action = isset($_POST['action']) ? sanitize($_POST['action'])
            : (isset($input['action']) ? sanitize($input['action']) : '');

    if ($action === 'bulk_record')      { bulkRecordAttendance(); }
    elseif ($action === 'record_attendance') { recordAttendance(); }

} elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if ($action === 'get_class_students')    { getClassStudents(); }
    elseif ($action === 'get_daily_summary') { getDailySummary(); }
    elseif ($action === 'get_attendance_history') { getAttendanceHistory(); }
    elseif ($action === 'get_student_attendance') { getStudentAttendance(); }
}

/* ── GET CLASS STUDENTS ─────────────────────────────────────────── */
function getClassStudents() {
    global $conn;
    checkSession();

    $class_id       = isset($_GET['class_id'])       ? intval($_GET['class_id'])       : 0;
    $attendance_date = isset($_GET['attendance_date']) ? sanitize($_GET['attendance_date']) : date('Y-m-d');

    if ($class_id <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid class ID']);
        return;
    }

    $stmt = $conn->prepare("
        SELECT s.student_id, s.student_number, s.first_name, s.last_name, s.gender,
               COALESCE(a.status, 'Not Recorded') as status,
               a.notes, a.attendance_id
        FROM students s
        LEFT JOIN attendance_records a
               ON s.student_id = a.student_id
              AND a.class_id = ?
              AND a.attendance_date = ?
        WHERE s.class_id = ? AND s.is_active = TRUE
        ORDER BY s.first_name, s.last_name
    ");
    $stmt->bind_param("isi", $class_id, $attendance_date, $class_id);
    $stmt->execute();
    $result = $stmt->get_result();

    $students = [];
    while ($row = $result->fetch_assoc()) { $students[] = $row; }

    echo json_encode(['success' => true, 'students' => $students, 'count' => count($students)]);
    $stmt->close();
}

/* ── BULK RECORD ────────────────────────────────────────────────── */
function bulkRecordAttendance() {
    global $conn;
    checkSession();

    $class_id        = isset($_POST['class_id'])        ? intval($_POST['class_id'])        : 0;
    $attendance_date = isset($_POST['attendance_date']) ? sanitize($_POST['attendance_date']) : date('Y-m-d');
    $records_raw     = isset($_POST['records'])         ? $_POST['records']                 : '[]';

    // Accept JSON string or already-decoded array
    $records = is_array($records_raw) ? $records_raw : json_decode($records_raw, true);

    if ($class_id <= 0 || empty($records)) {
        echo json_encode(['success' => false, 'message' => 'Invalid class or empty records']);
        return;
    }

    $ok  = 0;
    $bad = 0;
    $user_id = $_SESSION['user_id'];

    foreach ($records as $rec) {
        $student_id = intval($rec['student_id'] ?? 0);
        $status     = sanitize($rec['status']     ?? 'Absent');
        $notes      = sanitize($rec['notes']      ?? '');

        $valid = ['Present','Absent','Late','Excused','Medical Leave'];
        if ($student_id <= 0 || !in_array($status, $valid)) { $bad++; continue; }

        $stmt = $conn->prepare("
            INSERT INTO attendance_records
                (student_id, class_id, attendance_date, status, recorded_by, notes)
            VALUES (?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                status      = VALUES(status),
                notes       = VALUES(notes),
                recorded_by = VALUES(recorded_by)
        ");
        $stmt->bind_param("iissss", $student_id, $class_id, $attendance_date, $status, $user_id, $notes);
        $stmt->execute() ? $ok++ : $bad++;
        $stmt->close();
    }

    echo json_encode([
        'success'    => true,
        'message'    => "Saved: $ok record(s)" . ($bad ? ", $bad failed" : ""),
        'successful' => $ok,
        'failed'     => $bad
    ]);
}

/* ── SINGLE RECORD ──────────────────────────────────────────────── */
function recordAttendance() {
    global $conn;
    checkSession();

    $student_id      = intval($_POST['student_id']      ?? 0);
    $class_id        = intval($_POST['class_id']        ?? 0);
    $attendance_date = sanitize($_POST['attendance_date'] ?? date('Y-m-d'));
    $status          = sanitize($_POST['status']         ?? 'Absent');
    $notes           = sanitize($_POST['notes']          ?? '');
    $user_id         = $_SESSION['user_id'];

    if ($student_id <= 0 || $class_id <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid IDs']);
        return;
    }

    $stmt = $conn->prepare("
        INSERT INTO attendance_records
            (student_id, class_id, attendance_date, status, recorded_by, notes)
        VALUES (?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            status = VALUES(status), notes = VALUES(notes), recorded_by = VALUES(recorded_by)
    ");
    $stmt->bind_param("iissss", $student_id, $class_id, $attendance_date, $status, $user_id, $notes);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Attendance recorded']);
    } else {
        echo json_encode(['success' => false, 'message' => 'DB error: ' . $conn->error]);
    }
    $stmt->close();
}

/* ── DAILY SUMMARY ──────────────────────────────────────────────── */
function getDailySummary() {
    global $conn;
    checkSession();

    $attendance_date = isset($_GET['attendance_date']) ? sanitize($_GET['attendance_date']) : date('Y-m-d');

    $stmt = $conn->prepare("
        SELECT c.class_id, c.class_name, c.form_level,
               COUNT(a.attendance_id)                                    as total,
               SUM(a.status = 'Present')                                 as present,
               SUM(a.status = 'Absent')                                  as absent,
               SUM(a.status = 'Late')                                    as late,
               SUM(a.status = 'Excused')                                 as excused
        FROM classes c
        LEFT JOIN attendance_records a ON c.class_id = a.class_id AND a.attendance_date = ?
        WHERE c.is_active = TRUE
        GROUP BY c.class_id
        ORDER BY c.form_level, c.class_name
    ");
    $stmt->bind_param("s", $attendance_date);
    $stmt->execute();
    $result = $stmt->get_result();

    $summary = [];
    while ($row = $result->fetch_assoc()) { $summary[] = $row; }

    echo json_encode(['success' => true, 'summary' => $summary, 'attendance_date' => $attendance_date]);
    $stmt->close();
}

/* ── HISTORY ────────────────────────────────────────────────────── */
function getAttendanceHistory() {
    global $conn;
    checkSession();

    $class_id   = isset($_GET['class_id'])   ? intval($_GET['class_id'])            : 0;
    $start_date = isset($_GET['start_date']) ? sanitize($_GET['start_date'])        : date('Y-m-d', strtotime('-7 days'));
    $end_date   = isset($_GET['end_date'])   ? sanitize($_GET['end_date'])          : date('Y-m-d');

    if ($class_id > 0) {
        $stmt = $conn->prepare("
            SELECT a.*, s.student_number, s.first_name, s.last_name, u.full_name as recorded_by_name
            FROM attendance_records a
            JOIN students s ON a.student_id = s.student_id
            LEFT JOIN users u ON a.recorded_by = u.user_id
            WHERE a.class_id = ? AND a.attendance_date BETWEEN ? AND ?
            ORDER BY a.attendance_date DESC, s.first_name
        ");
        $stmt->bind_param("iss", $class_id, $start_date, $end_date);
    } else {
        $stmt = $conn->prepare("
            SELECT a.*, s.student_number, s.first_name, s.last_name, u.full_name as recorded_by_name
            FROM attendance_records a
            JOIN students s ON a.student_id = s.student_id
            LEFT JOIN users u ON a.recorded_by = u.user_id
            WHERE a.attendance_date BETWEEN ? AND ?
            ORDER BY a.attendance_date DESC, s.first_name
        ");
        $stmt->bind_param("ss", $start_date, $end_date);
    }

    $stmt->execute();
    $result = $stmt->get_result();

    $records = [];
    while ($row = $result->fetch_assoc()) { $records[] = $row; }

    echo json_encode(['success' => true, 'records' => $records, 'count' => count($records)]);
    $stmt->close();
}

/* ── STUDENT HISTORY ────────────────────────────────────────────── */
function getStudentAttendance() {
    global $conn;
    checkSession();

    $student_id = intval($_GET['student_id'] ?? 0);
    $start_date = sanitize($_GET['start_date'] ?? date('Y-m-d', strtotime('-30 days')));
    $end_date   = sanitize($_GET['end_date']   ?? date('Y-m-d'));

    if ($student_id <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid student ID']);
        return;
    }

    $stmt = $conn->prepare("
        SELECT a.attendance_id, a.attendance_date, a.status, a.notes,
               c.class_name, c.form_level
        FROM attendance_records a
        JOIN classes c ON a.class_id = c.class_id
        WHERE a.student_id = ? AND a.attendance_date BETWEEN ? AND ?
        ORDER BY a.attendance_date DESC
    ");
    $stmt->bind_param("iss", $student_id, $start_date, $end_date);
    $stmt->execute();
    $result = $stmt->get_result();

    $records = [];
    while ($row = $result->fetch_assoc()) { $records[] = $row; }

    echo json_encode(['success' => true, 'records' => $records]);
    $stmt->close();
}
?>