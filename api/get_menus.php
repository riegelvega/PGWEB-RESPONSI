<?php
header("Content-Type: application/json; charset=utf-8");
require_once "config.php";

$pdo = getDB();
$spotId = isset($_GET["spot_id"]) ? (int)$_GET["spot_id"] : 0;
$slug = isset($_GET["slug"]) ? trim($_GET["slug"]) : "";

if ($spotId <= 0 && $slug !== "") {
    $s = $pdo->prepare("SELECT id FROM spots WHERE slug = :slug LIMIT 1");
    $s->execute([":slug" => $slug]);
    $found = $s->fetch();
    if ($found) $spotId = (int)$found["id"];
}

if ($spotId <= 0) {
    echo json_encode(["status" => "ok", "spot" => null, "menus" => []]);
    exit;
}

$spotStmt = $pdo->prepare("SELECT * FROM spots WHERE id = :id LIMIT 1");
$spotStmt->execute([":id" => $spotId]);
$spot = $spotStmt->fetch();

$menuStmt = $pdo->prepare("SELECT id, spot_id, nama_menu, kategori_menu, harga, deskripsi FROM menus WHERE spot_id = :id AND is_available = 1 ORDER BY kategori_menu, id");
$menuStmt->execute([":id" => $spotId]);
$menus = $menuStmt->fetchAll();

echo json_encode([
    "status" => "ok",
    "spot" => $spot,
    "menus" => $menus
], JSON_UNESCAPED_UNICODE);
