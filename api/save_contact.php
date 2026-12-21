<?php
header("Content-Type: application/json; charset=utf-8");
require_once "config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method harus POST"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);
if (!$data || empty($data["nama"]) || empty($data["no_wa"]) || empty($data["pesan"])) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Mohon lengkapi nama, nomor WA, dan pesan."]);
    exit;
}

$allowedTopics = ["request-spot", "daftar-driver", "masukan"];
$topik = in_array($data["topik"] ?? "", $allowedTopics) ? $data["topik"] : "masukan";

$pdo = getDB();
$stmt = $pdo->prepare("
    INSERT INTO spot_requests (topik, nama, no_wa, detail_tambahan, pesan)
    VALUES (:topik, :nama, :no_wa, :detail_tambahan, :pesan)
");
$stmt->execute([
    ":topik" => $topik,
    ":nama" => trim($data["nama"]),
    ":no_wa" => trim($data["no_wa"]),
    ":detail_tambahan" => trim($data["detail_tambahan"] ?? ""),
    ":pesan" => trim($data["pesan"])
]);

echo json_encode([
    "status" => "ok",
    "id" => (int)$pdo->lastInsertId(),
    "message" => "Pengajuan berhasil tersimpan di database BremBrem."
]);
