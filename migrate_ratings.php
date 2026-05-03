<?php
// migrate_ratings.php - Run this once in your browser to create the ratings table
require_once 'db_connect.php';

$sql = "CREATE TABLE IF NOT EXISTS book_ratings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    book_id INT NOT NULL,
    user_id INT NOT NULL,
    rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_user_book (user_id, book_id),
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)";

echo "<html><body style='font-family:sans-serif; padding: 50px; text-align: center; direction: rtl;'>";

try {
    $conn->exec($sql);
    echo "<h1 style='color: green;'>✅ تم إنشاء جدول التقييمات بنجاح!</h1>";
    echo "<p>يمكنك الآن العودة لصفحة الكتاب واستخدام نظام التقييم.</p>";
    echo "<a href='home.html' style='display:inline-block; margin-top:20px; padding:10px 20px; background:#007bff; color:white; text-decoration:none; border-radius:5px;'>العودة للرئيسية</a>";
} catch(PDOException $e) {
    echo "<h1 style='color: red;'>❌ فشل إنشاء الجدول</h1>";
    echo "<p>الخطأ: " . $e->getMessage() . "</p>";
}

echo "</body></html>";
?>
