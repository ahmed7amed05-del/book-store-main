<?php
require_once 'db_connect.php';
$stmt = $conn->query("DESCRIBE books");
$columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
echo json_encode($columns);
?>
