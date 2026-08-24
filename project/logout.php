<?php
/**
 * Logout Script
 * Bishop Comboni College Attendance Management System
 *
 * Destroys the current session and returns a JSON response.
 * Can be called directly (GET) or via fetch/AJAX (POST) from the dashboard.
 */

require_once 'config.php';

// Log the logout action before destroying the session
if (isset($_SESSION['user_id'])) {
    logAction($_SESSION['user_id'], 'User logout', 'users', $_SESSION['user_id'], null, null);
}

// Clear all session variables
$_SESSION = [];

// Destroy the session cookie itself
if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000,
        $params["path"], $params["domain"],
        $params["secure"], $params["httponly"]
    );
}

// Destroy the session on the server
session_destroy();

// Respond appropriately based on how it was called
if (isset($_GET['redirect'])) {
    // Direct browser visit -> send user back to login page
    header('Location: index.html');
    exit;
}

echo json_encode([
    'success' => true,
    'message' => 'Logged out successfully'
]);
?>
