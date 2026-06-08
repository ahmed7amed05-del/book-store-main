<?php
// api/stats.php - Real-time Dashboard Stats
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

// 1. Total Books
$booksCount = $conn->query("SELECT COUNT(*) FROM books")->fetchColumn();

// 2. Total Users
$usersCount = $conn->query("SELECT COUNT(*) FROM users")->fetchColumn();

// 3. Total Orders
$ordersCount = $conn->query("SELECT COUNT(*) FROM orders")->fetchColumn();

// 4. Total Revenue
$revenue = $conn->query("SELECT SUM(total_amount) FROM orders WHERE status = 'completed'")->fetchColumn();

echo json_encode([
    'books' => $booksCount,
    'users' => $usersCount,
    'orders' => $ordersCount,
    'revenue' => number_format((float)($revenue ?? 0), 2)
]);
?>
