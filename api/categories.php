<?php
// api/categories.php
header('Content-Type: application/json');
require_once '../php/db_connect.php';

$stmt = $conn->query("SELECT * FROM categories");
$categories = $stmt->fetchAll();
echo json_encode($categories);
?>
