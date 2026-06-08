<?php
header('Content-Type: text/plain; charset=utf-8');
require_once '../php/db_connect.php';

echo "=== CATEGORIES TABLE ===\n";
$stmt = $conn->query("SELECT * FROM categories");
$cats = $stmt->fetchAll();
foreach ($cats as $cat) {
    $hex = bin2hex($cat['name']);
    echo "ID: {$cat['id']} | Name: [{$cat['name']}] | Hex: {$hex} | Len: " . mb_strlen($cat['name'], 'UTF-8') . "\n";
}

echo "\n=== BOOKS with category_name ===\n";
$stmt = $conn->query("SELECT b.id, b.title, b.category_id, c.name as category_name FROM books b LEFT JOIN categories c ON b.category_id = c.id");
$books = $stmt->fetchAll();
foreach ($books as $book) {
    $hex = bin2hex($book['category_name'] ?? 'NULL');
    echo "Book ID: {$book['id']} | Title: [{$book['title']}] | cat_id: {$book['category_id']} | cat_name: [{$book['category_name']}] | Hex: {$hex}\n";
}

echo "\n=== COMPARISON TEST ===\n";
// These are the keys used in books-logic.js
$jsKeys = ['روايات', 'كتب دينية', 'تنمية بشرية', 'تاريخ', 'علوم', 'أدب وشعر'];
foreach ($jsKeys as $key) {
    echo "JS Key: [{$key}] | Hex: " . bin2hex($key) . "\n";
}

// Check if db values match JS keys
echo "\n=== MATCH TEST ===\n";
foreach ($cats as $cat) {
    $found = false;
    foreach ($jsKeys as $key) {
        if (trim($cat['name']) === $key) {
            echo "MATCH: DB [{$cat['name']}] === JS [{$key}]\n";
            $found = true;
            break;
        }
    }
    if (!$found) {
        echo "NO MATCH: DB [{$cat['name']}] (hex: " . bin2hex($cat['name']) . ") not found in JS keys\n";
        // Check for leading/trailing spaces
        if ($cat['name'] !== trim($cat['name'])) {
            echo "  -> HAS LEADING/TRAILING WHITESPACE! Trimmed: [" . trim($cat['name']) . "]\n";
        }
        // Check with 'ال' prefix removed
        $withAl = 'ال' . $cat['name'];
        foreach ($jsKeys as $key) {
            if (trim($cat['name']) === $key || $withAl === $key) {
                echo "  -> Would match with trimming or 'ال' prefix\n";
            }
        }
    }
}
?>
