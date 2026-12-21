<?php
header("Content-Type: application/json; charset=utf-8");
$url = "http://localhost:8080/geoserver/brembrem/wfs?service=WFS&version=1.0.0&request=GetFeature&typeName=brembrem:spot_viral_jogja&outputFormat=application/json";
$ctx = stream_context_create(["http" => ["timeout" => 5]]);
$data = @file_get_contents($url, false, $ctx);
if ($data === false) {
    http_response_code(502);
    echo json_encode(["type" => "FeatureCollection", "features" => [], "error" => "WFS GeoServer tidak dapat diakses"], JSON_UNESCAPED_UNICODE);
    exit;
}
echo $data;
