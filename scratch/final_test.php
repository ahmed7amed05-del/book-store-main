<?php
header('Content-Type: text/html; charset=utf-8');
require_once '../php/db_connect.php';

$allCats = ['الروايات','الكتب الدينية','تنمية بشرية','التاريخ','العلوم','الأدب والشعر'];
$pass = 0; $fail = 0;

echo "<h2>🧪 اختبار شامل للفلترة</h2><hr>";

// Test 1: All books
$stmt = $conn->query("SELECT COUNT(*) as c FROM books");
$total = $stmt->fetch()['c'];
echo "<p>✅ <b>إجمالي الكتب في الداتابيز:</b> {$total}</p>";

// Test 2: Each category server-side
echo "<h3>اختبار الـ API لكل تصنيف:</h3><ul>";
foreach ($allCats as $cat) {
    $stmt = $conn->prepare("SELECT b.id, b.title, c.name as cat FROM books b LEFT JOIN categories c ON b.category_id = c.id WHERE TRIM(c.name) = ?");
    $stmt->execute([trim($cat)]);
    $books = $stmt->fetchAll();
    $count = count($books);
    $icon = $count > 0 ? "✅" : "⚠️";
    echo "<li>{$icon} <b>{$cat}</b>: {$count} كتاب</li>";
    if ($count > 0) $pass++; else $fail++;
}
echo "</ul>";

// Test 3: Verify category names match JS keys
echo "<h3>مطابقة أسماء التصنيفات مع JS keys:</h3><ul>";
$stmt = $conn->query("SELECT id, TRIM(name) as name FROM categories ORDER BY id");
$dbCats = $stmt->fetchAll();
foreach ($dbCats as $cat) {
    if (in_array($cat['name'], $allCats)) {
        echo "<li>✅ <b>{$cat['name']}</b> - متطابق مع JS</li>";
    } else {
        echo "<li>❌ <b>{$cat['name']}</b> - غير متطابق!</li>";
    }
}
echo "</ul>";

echo "<hr><h3>النتيجة: <span style='color:".($fail==0?'green':'red')."'>".($fail==0?"✅ كل التصنيفات شغالة!":"⚠️ {$fail} تصنيف فيه مشكلة")."</span></h3>";
?>
