<?php
header("Content-Type: application/json; charset=utf-8");
require_once "config.php";

$pdo = getDB();
$q = isset($_GET["q"]) ? trim($_GET["q"]) : "";
$mode = isset($_GET["mode"]) ? trim($_GET["mode"]) : "";
$status = isset($_GET["status"]) ? trim($_GET["status"]) : "";

$sql = "
  SELECT o.*,
         d.nama AS driver_nama,
         (
           SELECT GROUP_CONCAT(CONCAT(oi.qty, 'x ', oi.nama_menu_snapshot) ORDER BY oi.id SEPARATOR ', ')
           FROM order_items oi
           WHERE oi.order_id = o.id
         ) AS items_summary
  FROM orders o
  LEFT JOIN drivers d ON o.driver_id = d.id
  WHERE 1=1
";
$params = [];

if ($mode === "jastip" || $mode === "anjem") {
    $sql .= " AND o.mode = :mode";
    $params[":mode"] = $mode;
}
$allowedStatus = ["Menunggu", "Diproses", "Diantar", "Selesai", "Batal"];
if (in_array($status, $allowedStatus, true)) {
    $sql .= " AND o.status_order = :status";
    $params[":status"] = $status;
}
if ($q !== "") {
    $sql .= " AND (o.kode_order LIKE :q OR o.nama_pemesan LIKE :q OR o.titik_jemput_nama LIKE :q OR o.titik_antar_nama LIKE :q)";
    $params[":q"] = "%{$q}%";
}

$sql .= " ORDER BY o.created_at DESC, o.id DESC";
$stmt = $pdo->prepare($sql);
$stmt->execute($params);

echo json_encode([
    "status" => "ok",
    "source" => "mysql",
    "orders" => $stmt->fetchAll()
], JSON_UNESCAPED_UNICODE);
