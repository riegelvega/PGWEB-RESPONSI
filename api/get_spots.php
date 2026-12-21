<?php
header("Content-Type: application/json; charset=utf-8");
require_once "config.php";

$pdo = getDB();
$q = isset($_GET["q"]) ? trim($_GET["q"]) : "";
$kategori = isset($_GET["kategori"]) ? trim($_GET["kategori"]) : "";

$sql = "SELECT * FROM spots WHERE is_active = 1";
$params = [];

if ($q !== "") {
    $sql .= " AND (nama LIKE :q OR area LIKE :q OR alamat LIKE :q OR deskripsi LIKE :q)";
    $params[":q"] = "%{$q}%";
}
if ($kategori !== "" && $kategori !== "Semua") {
    $sql .= " AND kategori = :kategori";
    $params[":kategori"] = $kategori;
}

$sql .= " ORDER BY id ASC";
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$rows = $stmt->fetchAll();

$features = [];
foreach ($rows as $row) {
    $features[] = [
        "type" => "Feature",
        "properties" => [
            "id" => (int)$row["id"],
            "slug" => $row["slug"],
            "nama" => $row["nama"],
            "kategori" => $row["kategori"],
            "area" => $row["area"],
            "alamat" => $row["alamat"],
            "deskripsi" => $row["deskripsi"],
            "lvl_antre" => $row["level_antre"],
            "biaya_antr" => (int)$row["biaya_antre"],
            "est_harga" => (int)$row["estimasi_harga"],
            "jam_buka" => $row["jam_buka"],
            "gambar" => $row["gambar"],
            "emoji" => $row["emoji"]
        ],
        "geometry" => [
            "type" => "Point",
            "coordinates" => [(float)$row["longitude"], (float)$row["latitude"]]
        ]
    ];
}

echo json_encode([
    "type" => "FeatureCollection",
    "source" => "mysql",
    "features" => $features
], JSON_UNESCAPED_UNICODE);
