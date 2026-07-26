<?php
$config = require __DIR__ . '/config.local.php';

$servername = $config['servername'];
$username   = $config['username'];
$password   = $config['password'];
$dbname     = $config['dbname'];

// Create a database connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
?>