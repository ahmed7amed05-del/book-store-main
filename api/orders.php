<?php
session_start();
header('Content-Type: application/json');
require_once '../php/db_connect.php';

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
        // Create new order (ضيف أو مسجّل — يُربط الطلب بجلسة PHP فقط لتفادي أخطاء المفتاح الأجنبي)
        $data = json_decode(file_get_contents('php://input'), true);
        if (!$data || !is_array($data['items'] ?? null) || count($data['items']) === 0) {
            echo json_encode(['success' => false, 'message' => 'بيانات الطلب ناقصة أو غير صالحة']);
            exit;
        }

        try {
            $conn->beginTransaction();

            // لا نثق بـ user_id القادم من المتصفح (قد يكون غير موجود في users فيسبب فشل FK)
            $userId = isset($_SESSION['user_id']) ? (int) $_SESSION['user_id'] : null;

            $totalAmount = round((float) ($data['total_amount'] ?? 0), 2);
            $paymentMethod = (string) ($data['payment_method'] ?? 'cash');
            $shippingAddress = (string) ($data['shipping_address'] ?? '');
            $phone = (string) ($data['phone'] ?? '');

            if ($totalAmount <= 0) {
                throw new Exception('إجمالي الطلب غير صالح');
            }

            // Insert into orders
            $query = "INSERT INTO orders (user_id, total_amount, payment_method, shipping_address, phone, status) 
                      VALUES (?, ?, ?, ?, ?, 'pending')";
            $stmt = $conn->prepare($query);
            $stmt->execute([$userId, $totalAmount, $paymentMethod, $shippingAddress, $phone]);
            $orderId = $conn->lastInsertId();

            // Insert items + تحديث المخزون (مع دعم قواعد قديمة بدون عمود sales_count)
            $hasSalesCount = false;
            try {
                $colStmt = $conn->query("SHOW COLUMNS FROM books LIKE 'sales_count'");
                $hasSalesCount = $colStmt && $colStmt->fetch() !== false;
            } catch (Exception $e) {
                $hasSalesCount = false;
            }

            foreach ($data['items'] as $item) {
                $bookId = (int) ($item['id'] ?? 0);
                $qty = (int) ($item['qty'] ?? 0);
                $linePrice = round((float) ($item['price'] ?? 0), 2);
                if ($bookId <= 0 || $qty <= 0 || $linePrice < 0) {
                    throw new Exception('بيانات أحد بنود الطلب غير صالحة');
                }

                $itemQuery = "INSERT INTO order_items (order_id, book_id, quantity, price) VALUES (?, ?, ?, ?)";
                $itemStmt = $conn->prepare($itemQuery);
                $itemStmt->execute([$orderId, $bookId, $qty, $linePrice]);

                if ($hasSalesCount) {
                    $updateBookQuery = "UPDATE books SET stock = stock - ?, sales_count = IFNULL(sales_count, 0) + ? WHERE id = ?";
                    $updateBookStmt = $conn->prepare($updateBookQuery);
                    $updateBookStmt->execute([$qty, $qty, $bookId]);
                } else {
                    $updateBookStmt = $conn->prepare("UPDATE books SET stock = stock - ? WHERE id = ?");
                    $updateBookStmt->execute([$qty, $bookId]);
                }
            }

            $conn->commit();
            echo json_encode(['success' => true, 'order_id' => (int) $orderId]);
        } catch (Exception $e) {
            if ($conn->inTransaction()) {
                $conn->rollBack();
            }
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
