<?php
header("Content-Type: application/json; charset=utf-8");
require_once "config.php";

$pdo = getDB();
$q = isset($_GET["q"]) ? trim($_GET["q"]) : "";
$spotId = isset($_GET["spot_id"]) ? (int)$_GET["spot_id"] : 0;

$sql = "
  SELECT m.id, m.spot_id, m.nama_menu, m.kategori_menu, m.harga, m.deskripsi, m.is_available,
         s.nama AS spot_nama, s.slug AS spot_slug, s.area AS spot_area, s.kategori AS spot_kategori
  FROM menus m
  INNER JOIN spots s ON s.id = m.spot_id
  WHERE m.is_available = 1
";
$params = [];

if ($spotId > 0) {
    $sql .= " AND m.spot_id = :spot_id";
    $params[":spot_id"] = $spotId;
}
if ($q !== "") {
    $sql .= " AND (m.nama_menu LIKE :q OR s.nama LIKE :q OR m.kategori_menu LIKE :q)";
    $params[":q"] = "%{$q}%";
}

$sql .= " ORDER BY s.id ASC, m.kategori_menu ASC, m.id ASC";
$stmt = $pdo->prepare($sql);
$stmt->execute($params);

echo json_encode([
    "status" => "ok",
    "source" => "mysql",
    "menus" => $stmt->fetchAll()
], JSON_UNESCAPED_UNICODE);
