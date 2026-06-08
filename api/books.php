<?php
// api/books.php - CRUD for Books
session_start();
header('Content-Type: application/json');
require_once '../php/db_connect.php';

$method = $_SERVER['REQUEST_METHOD'];

// Helper to check if admin
function isAdmin() {
    return isset($_SESSION['user_role']) && strtolower($_SESSION['user_role']) === 'admin';
}

switch($method) {
    case 'GET':
        $action = $_GET['action'] ?? '';
        
        if ($action === 'library') {
            $userId = $_SESSION['user_id'] ?? null;
            if (!$userId) {
                http_response_code(401);
                echo json_encode([]);
                exit;
            }
            
            // Get books from completed orders only
            $query = "SELECT DISTINCT b.* 
                      FROM books b 
                      JOIN order_items oi ON b.id = oi.book_id 
                      JOIN orders o ON oi.order_id = o.id 
                      WHERE o.user_id = ? AND o.status = 'completed'";
            $stmt = $conn->prepare($query);
            $stmt->execute([$userId]);
            echo json_encode($stmt->fetchAll());
            exit;
        }

        if (isset($_GET['id'])) {
            $id = $_GET['id'];
            $query = "SELECT b.*, c.name as category_name FROM books b LEFT JOIN categories c ON b.category_id = c.id WHERE b.id = ?";
            $stmt = $conn->prepare($query);
            $stmt->execute([$id]);
            $book = $stmt->fetch();
            
            if ($book) {
                // Check purchase status
                $isPurchased = false;
                $userId = $_SESSION['user_id'] ?? null;
                if ($userId) {
                    $purchaseQuery = "SELECT COUNT(*) FROM orders o 
                                    JOIN order_items oi ON o.id = oi.order_id 
                                    WHERE o.user_id = ? AND oi.book_id = ? AND o.status = 'completed'";
                    $purchaseStmt = $conn->prepare($purchaseQuery);
                    $purchaseStmt->execute([$userId, $id]);
                    $isPurchased = ($purchaseStmt->fetchColumn() > 0);
                }
                $book['is_purchased'] = $isPurchased;
                echo json_encode($book);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Book not found']);
            }
            exit;
        }

        // Get all books or filter by category
        $query = "SELECT b.*, c.name as category_name FROM books b LEFT JOIN categories c ON b.category_id = c.id";
        $params = [];
        $whereClauses = [];

        if (isset($_GET['category']) && $_GET['category'] !== 'all') {
            $whereClauses[] = "TRIM(c.name) = ?";
            $params[] = trim($_GET['category']);
        }

        if (isset($_GET['search'])) {
            $search = "%" . $_GET['search'] . "%";
            $whereClauses[] = "(b.title LIKE ? OR b.author LIKE ?)";
            $params[] = $search;
            $params[] = $search;
        }

        if (isset($_GET['min_price'])) {
            $whereClauses[] = "b.price >= ?";
            $params[] = (float)$_GET['min_price'];
        }

        if (isset($_GET['max_price'])) {
            $whereClauses[] = "b.price <= ?";
            $params[] = (float)$_GET['max_price'];
        }

        if (!empty($whereClauses)) {
            $query .= " WHERE " . implode(" AND ", $whereClauses);
        }

        $query .= " ORDER BY b.created_at DESC";
        $stmt = $conn->prepare($query);
        $stmt->execute($params);
        $books = $stmt->fetchAll();
        echo json_encode($books);
        break;

    case 'POST':
    case 'PUT':
        // Create or Update book (Admin only)
        if (!isAdmin()) {
            echo json_encode(['success' => false, 'message' => 'Unauthorized']);
            http_response_code(403);
            exit;
        }

        // Use $_POST for multipart data (common for file uploads)
        // If it's a PUT request from frontend, we might send it as POST with an ID
        $data = $_POST;
        $id = $data['id'] ?? ($_GET['id'] ?? null);

        $imagePath = $data['existing_image'] ?? 'default.jpg';
        $pdfPath = $data['existing_pdf'] ?? null;

        $uploadDir = '../uploads/';
        if (!is_dir($uploadDir)) mkdir($uploadDir, 0777, true);

        // Handle Image Upload
        if (isset($_FILES['image']) && $_FILES['image']['error'] === 0) {
            $fileExt = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
            $fileName = uniqid('book_') . '.' . $fileExt;
            if (move_uploaded_file($_FILES['image']['tmp_name'], $uploadDir . $fileName)) {
                $imagePath = 'uploads/' . $fileName;
            }
        }

        // Handle PDF Upload
        if (isset($_FILES['pdf_file']) && $_FILES['pdf_file']['error'] === 0) {
            $fileExt = strtolower(pathinfo($_FILES['pdf_file']['name'], PATHINFO_EXTENSION));
            if ($fileExt === 'pdf') {
                $fileName = uniqid('pdf_') . '.' . $fileExt;
                if (move_uploaded_file($_FILES['pdf_file']['tmp_name'], $uploadDir . $fileName)) {
                    $pdfPath = 'uploads/' . $fileName;
                } else {
                    error_log("Failed to move PDF to: " . $uploadDir . $fileName);
                }
            } else {
                error_log("Invalid PDF extension: " . $fileExt);
            }
        } elseif (isset($_FILES['pdf_file']) && $_FILES['pdf_file']['error'] !== 0 && $_FILES['pdf_file']['error'] !== 4) {
            error_log("PDF Upload Error Code: " . $_FILES['pdf_file']['error']);
        }

        if ($method === 'POST' && !$id) {
            $sql = "INSERT INTO books (title, author, publisher, description, price, old_price, discount, image, pdf_file, category_id, pages, language, publish_year, isbn, stock) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
            $params = [
                $data['title'], $data['author'], $data['publisher'] ?? '', $data['description'] ?? '',
                $data['price'], $data['old_price'] ?? null, $data['discount'] ?? null,
                $imagePath, $pdfPath, $data['category_id'] ?? null,
                $data['pages'] ?? 0, $data['language'] ?? 'العربية',
                $data['publish_year'] ?? null, $data['isbn'] ?? '', $data['stock'] ?? 0
            ];
        } else {
            if (!$id) {
                echo json_encode(['success' => false, 'message' => 'ID required for update']);
                exit;
            }
            $sql = "UPDATE books SET title=?, author=?, publisher=?, description=?, price=?, old_price=?, discount=?, image=?, pdf_file=?, category_id=?, pages=?, language=?, publish_year=?, isbn=?, stock=? WHERE id=?";
            $params = [
                $data['title'], $data['author'], $data['publisher'] ?? '', $data['description'] ?? '',
                $data['price'], $data['old_price'] ?? null, $data['discount'] ?? null,
                $imagePath, $pdfPath, $data['category_id'] ?? null,
                $data['pages'] ?? 0, $data['language'] ?? 'العربية',
                $data['publish_year'] ?? null, $data['isbn'] ?? '', $data['stock'] ?? 0,
                $id
            ];
        }
        
        $stmt = $conn->prepare($sql);
        $success = $stmt->execute($params);

        echo json_encode(['success' => $success, 'message' => $success ? ($id ? 'Book updated' : 'Book added') : 'Failed to save book']);
        break;

    case 'DELETE':
        // Delete book (Admin only)
        if (!isAdmin()) {
            echo json_encode(['success' => false, 'message' => 'Unauthorized']);
            http_response_code(403);
            exit;
        }

        $id = $_GET['id'] ?? null;
        if (!$id) {
            echo json_encode(['success' => false, 'message' => 'ID required']);
            exit;
        }

        $stmt = $conn->prepare("DELETE FROM books WHERE id = ?");
        $success = $stmt->execute([$id]);
        echo json_encode(['success' => $success, 'message' => $success ? 'Book deleted' : 'Failed to delete book']);
        break;
}
?>
