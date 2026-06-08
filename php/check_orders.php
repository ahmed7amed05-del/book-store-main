<?php
require_once 'db_connect.php';
$stmt = $conn->query("SELECT * FROM orders");
echo "Orders: " . json_encode($stmt->fetchAll(PDO::FETCH_ASSOC)) . "\n";
$stmt = $conn->query("SELECT * FROM order_items");
echo "Items: " . json_encode($stmt->fetchAll(PDO::FETCH_ASSOC)) . "\n";
?>
