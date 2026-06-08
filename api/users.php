<?php
// api/users.php - Manage Users
session_start();
header('Content-Type: application/json');
require_once '../php/db_connect.php';

function isAdmin() {
    return isset($_SESSION['user_role']) && strtolower($_SESSION['user_role']) === 'admin';
}

if (!isAdmin()) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        $stmt = $conn->query("SELECT id, fullname, email, role, created_at FROM users ORDER BY created_at DESC");
        echo json_encode($stmt->fetchAll());
        break;

    case 'PUT': // Update Role
        $data = json_decode(file_get_contents('php://input'), true);
        $id = $_GET['id'] ?? null;
        if ($id) {
            $stmt = $conn->prepare("UPDATE users SET role = ? WHERE id = ?");
            $success = $stmt->execute([$data['role'], $id]);
            echo json_encode(['success' => $success]);
        }
        break;

    case 'DELETE':
        $id = $_GET['id'] ?? null;
        if ($id) {
            $stmt = $conn->prepare("DELETE FROM users WHERE id = ?");
            $success = $stmt->execute([$id]);
            echo json_encode(['success' => $success]);
        }
        break;
}
?>
