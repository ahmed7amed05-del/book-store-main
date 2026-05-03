<?php
session_start();
header('Content-Type: application/json');
require_once '../db_connect.php';

function isAdmin() {
    return isset($_SESSION['user_role']) && strtolower($_SESSION['user_role']) === 'admin';
}

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        $userId = $_SESSION['user_id'] ?? null;
        if (!$userId) {
            http_response_code(401);
            echo json_encode(['error' => 'يرجى تسجيل الدخول']);
            exit;
        }

        if (isAdmin()) {
            // Admin sees everything
            $query = "SELECT o.*, u.fullname as customer_name 
                      FROM orders o 
                      LEFT JOIN users u ON o.user_id = u.id 
                      ORDER BY o.created_at DESC";
            $stmt = $conn->query($query);
        } else {
            // Regular user only sees their own
            $query = "SELECT o.*, 'أنا' as customer_name 
                      FROM orders o 
                      WHERE o.user_id = ? 
                      ORDER BY o.created_at DESC";
            $stmt = $conn->prepare($query);
            $stmt->execute([$userId]);
        }
        $orders = $stmt->fetchAll();

        // For each order, get its items
        foreach ($orders as &$order) {
            $itemQuery = "SELECT oi.*, b.title as book_title, b.image as book_image 
                         FROM order_items oi 
                         JOIN books b ON oi.book_id = b.id 
                         WHERE oi.order_id = ?";
            $itemStmt = $conn->prepare($itemQuery);
            $itemStmt->execute([$order['id']]);
            $order['items'] = $itemStmt->fetchAll();
        }

        echo json_encode($orders);
        break;

    case 'POST':
        // Create new order
        $data = json_decode(file_get_contents('php://input'), true);
        if (!$data) {
            echo json_encode(['success' => false, 'message' => 'بيانات غير صالحة']);
            exit;
        }

        try {
            $conn->beginTransaction();

            $userId = $data['user_id'] ?? null;
            $totalAmount = $data['total_amount'];
            $paymentMethod = $data['payment_method'];
            $shippingAddress = $data['shipping_address'];
            $phone = $data['phone'];

            // Insert into orders
            $query = "INSERT INTO orders (user_id, total_amount, payment_method, shipping_address, phone, status) 
                      VALUES (?, ?, ?, ?, ?, 'pending')";
            $stmt = $conn->prepare($query);
            $stmt->execute([$userId, $totalAmount, $paymentMethod, $shippingAddress, $phone]);
            $orderId = $conn->lastInsertId();

            // Insert items
            foreach ($data['items'] as $item) {
                $itemQuery = "INSERT INTO order_items (order_id, book_id, quantity, price) VALUES (?, ?, ?, ?)";
                $itemStmt = $conn->prepare($itemQuery);
                $itemStmt->execute([$orderId, $item['id'], $item['qty'], $item['price']]);

                // Update book sales count and stock
                $updateBookQuery = "UPDATE books SET stock = stock - ?, sales_count = sales_count + ? WHERE id = ?";
                $updateBookStmt = $conn->prepare($updateBookQuery);
                $updateBookStmt->execute([$item['qty'], $item['qty'], $item['id']]);
            }

            $conn->commit();
            echo json_encode(['success' => true, 'order_id' => $orderId]);
        } catch (Exception $e) {
            $conn->rollBack();
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
        break;

    case 'PUT':
        // Update order status (Admin only)
        if (!isAdmin()) {
            http_response_code(403);
            echo json_encode(['error' => 'Unauthorized']);
            exit;
        }

        $data = json_decode(file_get_contents('php://input'), true);
        if (isset($data['id']) && isset($data['status'])) {
            $query = "UPDATE orders SET status = ? WHERE id = ?";
            $stmt = $conn->prepare($query);
            $stmt->execute([$data['status'], $data['id']]);
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'message' => 'بيانات ناقصة']);
        }
        break;

    case 'DELETE':
        // Delete order (Admin only)
        if (!isAdmin()) {
            http_response_code(403);
            echo json_encode(['error' => 'Unauthorized']);
            exit;
        }

        if (isset($_GET['id'])) {
            $query = "DELETE FROM orders WHERE id = ?";
            $stmt = $conn->prepare($query);
            $stmt->execute([$_GET['id']]);
            echo json_encode(['success' => true]);
        }
        break;
}
?>
