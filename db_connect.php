<?php
// db_connect.php - Database connection using PDO

$host = 'localhost';
$db_name = 'bookstore_db';
$username = 'root'; // Change this if you have a different MySQL username
$password = '';     // Change this if you have a different MySQL password

try {
    $conn = new PDO("mysql:host=$host;dbname=$db_name;charset=utf8", $username, $password);
    // Set PDO error mode to exception
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}
?>
