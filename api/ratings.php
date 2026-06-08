<?php
// api/ratings.php - Handle book ratings
session_start();
header('Content-Type: application/json');
require_once '../php/db_connect.php';

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        $bookId = $_GET['book_id'] ?? null;
        if (!$bookId) {
            echo json_encode(['error' => 'Book ID required']);
            exit;
        }

        try {
            $query = "SELECT r.*, u.fullname FROM book_ratings r 
                      JOIN users u ON r.user_id = u.id 
                      WHERE r.book_id = ? 
                      ORDER BY r.created_at DESC";
            $stmt = $conn->prepare($query);
            $stmt->execute([$bookId]);
            $ratings = $stmt->fetchAll(PDO::FETCH_ASSOC);

            echo json_encode($ratings);
        } catch (PDOException $e) {
            // If table doesn't exist yet, just return empty array instead of crashing
            echo json_encode([]);
        }
        break;

    case 'POST':
        $userId = $_SESSION['user_id'] ?? null;
        if (!$userId) {
            http_response_code(401);
            echo json_encode(['success' => false, 'message' => 'يجب تسجيل الدخول للتقييم']);
            exit;
        }

        $data = json_decode(file_get_contents('php://input'), true);
        $bookId = $data['book_id'] ?? null;
        $rating = $data['rating'] ?? null;
        $comment = $data['comment'] ?? null;

        if (!$bookId || !$rating) {
            echo json_encode(['success' => false, 'message' => 'بيانات ناقصة']);
            exit;
        }

        try {
            $conn->beginTransaction();

            // Insert or update rating
            $sql = "INSERT INTO book_ratings (book_id, user_id, rating, comment) 
                    VALUES (?, ?, ?, ?) 
                    ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment)";
            $stmt = $conn->prepare($sql);
            $stmt->execute([$bookId, $userId, $rating, $comment]);

            // Recalculate average rating for the book
            $calcSql = "SELECT AVG(rating) as avg_rating, COUNT(*) as counts FROM book_ratings WHERE book_id = ?";
            $calcStmt = $conn->prepare($calcSql);
            $calcStmt->execute([$bookId]);
            $stats = $calcStmt->fetch(PDO::FETCH_ASSOC);

            // Update books table
            $updateSql = "UPDATE books SET rating = ?, reviews_count = ? WHERE id = ?";
            $updateStmt = $conn->prepare($updateSql);
            $updateStmt->execute([round($stats['avg_rating'], 1), $stats['counts'], $bookId]);

            $conn->commit();
            echo json_encode(['success' => true, 'message' => 'تم حفظ تقييمك بنجاح', 'new_rating' => round($stats['avg_rating'], 1), 'new_count' => $stats['counts']]);
        } catch (Exception $e) {
            $conn->rollBack();
            echo json_encode(['success' => false, 'message' => 'فشل في حفظ التقييم: ' . $e->getMessage()]);
        }
        break;
}
?>
