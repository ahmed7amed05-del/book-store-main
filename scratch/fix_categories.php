<?php
header('Content-Type: text/plain; charset=utf-8');
require_once '../php/db_connect.php';

echo "=== Fixing category names (removing leading/trailing whitespace) ===\n\n";

// Fix whitespace
$stmt = $conn->query("SELECT id, name FROM categories");
$cats = $stmt->fetchAll();
foreach ($cats as $cat) {
    $trimmed = trim($cat['name']);
    if ($trimmed !== $cat['name']) {
        $update = $conn->prepare("UPDATE categories SET name = ? WHERE id = ?");
        $update->execute([$trimmed, $cat['id']]);
        echo "FIXED: ID {$cat['id']} | [{$cat['name']}] -> [{$trimmed}]\n";
    } else {
        echo "OK: ID {$cat['id']} | [{$cat['name']}]\n";
    }
}

echo "\n=== After fix ===\n";
$stmt = $conn->query("SELECT * FROM categories ORDER BY id");
$cats = $stmt->fetchAll();
foreach ($cats as $cat) {
    echo "ID: {$cat['id']} | Name: [{$cat['name']}]\n";
}

echo "\n=== Books with updated category names ===\n";
$stmt = $conn->query("SELECT b.id, b.title, c.name as category_name FROM books b LEFT JOIN categories c ON b.category_id = c.id");
$books = $stmt->fetchAll();
foreach ($books as $book) {
    echo "Book: [{$book['title']}] | Category: [{$book['category_name']}]\n";
}
?>
