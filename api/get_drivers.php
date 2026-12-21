<?php
header("Content-Type: application/json; charset=utf-8");
require_once "config.php";

$pdo = getDB();
$stmt = $pdo->query("SELECT id, nama, no_wa, domisili, kendaraan, status_aktif, created_at FROM drivers ORDER BY id ASC");

echo json_encode([
    "status" => "ok",
    "source" => "mysql",
    "drivers" => $stmt->fetchAll()
], JSON_UNESCAPED_UNICODE);
