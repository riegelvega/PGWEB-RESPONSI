<?php
header("Content-Type: application/json; charset=utf-8");
require_once "config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method harus POST"]);
    exit;
}

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

if (!$data || empty($data["nama_pemesan"]) || empty($data["titik_jemput_nama"]) || empty($data["titik_antar_nama"])) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Data order belum lengkap."]);
    exit;
}

$pdo = getDB();
$kodeOrder = "BRM-" . date("ymd") . "-" . strtoupper(substr(bin2hex(random_bytes(3)), 0, 5));

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare("
        INSERT INTO orders (
            kode_order, mode, nama_pemesan, no_wa_pemesan, spot_id,
            titik_jemput_nama, lat_jemput, lng_jemput,
            titik_antar_nama, lat_antar, lng_antar,
            jarak_meter, biaya_bbm, biaya_dasar, biaya_antre, biaya_tambahan,
            total_ongkir, total_barang, grand_total, catatan
        ) VALUES (
            :kode_order, :mode, :nama_pemesan, :no_wa_pemesan, :spot_id,
            :titik_jemput_nama, :lat_jemput, :lng_jemput,
            :titik_antar_nama, :lat_antar, :lng_antar,
            :jarak_meter, :biaya_bbm, :biaya_dasar, :biaya_antre, :biaya_tambahan,
            :total_ongkir, :total_barang, :grand_total, :catatan
        )
    ");

    $stmt->execute([
        ":kode_order" => $kodeOrder,
        ":mode" => ($data["mode"] === "anjem") ? "anjem" : "jastip",
        ":nama_pemesan" => trim($data["nama_pemesan"]),
        ":no_wa_pemesan" => trim($data["no_wa_pemesan"] ?? "-"),
        ":spot_id" => !empty($data["spot_id"]) ? (int)$data["spot_id"] : null,
        ":titik_jemput_nama" => trim($data["titik_jemput_nama"]),
        ":lat_jemput" => (float)$data["lat_jemput"],
        ":lng_jemput" => (float)$data["lng_jemput"],
        ":titik_antar_nama" => trim($data["titik_antar_nama"]),
        ":lat_antar" => (float)$data["lat_antar"],
        ":lng_antar" => (float)$data["lng_antar"],
        ":jarak_meter" => (int)$data["jarak_meter"],
        ":biaya_bbm" => (int)$data["biaya_bbm"],
        ":biaya_dasar" => (int)($data["biaya_dasar"] ?? 2000),
        ":biaya_antre" => (int)($data["biaya_antre"] ?? 0),
        ":biaya_tambahan" => (int)($data["biaya_tambahan"] ?? 0),
        ":total_ongkir" => (int)$data["total_ongkir"],
        ":total_barang" => (int)($data["total_barang"] ?? 0),
        ":grand_total" => (int)$data["grand_total"],
        ":catatan" => trim($data["catatan"] ?? "")
    ]);

    $orderId = $pdo->lastInsertId();

    if (!empty($data["items"]) && is_array($data["items"])) {
        $itemStmt = $pdo->prepare("
            INSERT INTO order_items (order_id, menu_id, nama_menu_snapshot, qty, harga_satuan, subtotal)
            VALUES (:order_id, :menu_id, :nama_menu_snapshot, :qty, :harga_satuan, :subtotal)
        ");
        foreach ($data["items"] as $item) {
            $qty = max(1, (int)$item["qty"]);
            $harga = max(0, (int)$item["harga"]);
            $itemStmt->execute([
                ":order_id" => $orderId,
                ":menu_id" => !empty($item["menu_id"]) ? (int)$item["menu_id"] : null,
                ":nama_menu_snapshot" => trim($item["nama_menu"]),
                ":qty" => $qty,
                ":harga_satuan" => $harga,
                ":subtotal" => $qty * $harga
            ]);
        }
    }

    $pdo->commit();
    echo json_encode([
        "status" => "ok",
        "kode_order" => $kodeOrder,
        "order_id" => (int)$orderId
    ]);
} catch (Exception $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
