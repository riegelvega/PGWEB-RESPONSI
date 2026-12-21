# BremBrem — WebGIS Jastip dan Anjem Transparan Yogyakarta

Aplikasi WebGIS berbasis Location-Based Service (LBS) untuk menghitung tarif jasa titip (jastip) kuliner/oleh-oleh dan antar-jemput (anjem) di Yogyakarta berdasarkan jarak rute jaringan jalan raya.

## Daftar Isi

- [1. Nama dan Deskripsi Produk](#1-nama-dan-deskripsi-produk)
- [2. Teknologi Pembangun Produk](#2-teknologi-pembangun-produk)
- [3. Sumber Data](#3-sumber-data)
- [4. Struktur Program](#4-struktur-program)
- [5. Tangkapan Layar Komponen Penting Produk](#5-tangkapan-layar-komponen-penting-produk)
- [6. Cara Menjalankan di Lokal](#6-cara-menjalankan-di-lokal)

## 1. Nama dan Deskripsi Produk

| Atribut | Keterangan |
| :--- | :--- |
| Nama Produk | BremBrem (WebGIS Jastip dan Anjem Transparan Yogyakarta) |
| Tema | [Transportasi / Ekonomi] — pilih salah satu |
| Wilayah Studi | Daerah Istimewa Yogyakarta (fokus Kota Yogyakarta dan Sleman) |

BremBrem hadir sebagai alternatif atas tarif flat yang kurang proporsional dan potongan aplikator yang tinggi. Pengguna dapat menentukan titik jemput/beli (Titik A) dan titik antar (Titik B) langsung di peta, lalu sistem menghitung estimasi ongkir secara terbuka berdasarkan jarak rute nyata dengan skema 0% potongan untuk driver dan harga barang sesuai nota kasir.

### Fitur Utama

- Peta interaktif multi-layer yang menampilkan 12 titik spot Yogyakarta (kuliner viral, jajanan mahasiswa, oleh-oleh, serta simpul anjem seperti Stasiun Tugu, Stasiun Lempuyangan, dan area kampus UGM/UNY) dengan pengelompokan MarkerCluster serta layer WMS/WFS GeoServer.
- Mode Jastip dan Anjem dengan penentuan Titik A dan Titik B melalui klik marker spot, pencarian alamat (geocoding area DIY), deteksi lokasi GPS (Lokasiku), atau pin point di peta, lengkap dengan tombol tukar arah.
- Analisis rute jalan raya menggunakan OSRM (dengan cadangan Haversine) dan kalkulasi tarif otomatis dari patokan BBM Pertalite (Rp 1.200/km atau Rp 1,2/m), biaya dasar (Rp 2.000), biaya antre spot (Rp 0 / Rp 2.000 / Rp 4.000), serta opsi hujan (+Rp 2.000) dan multi-stop (+Rp 3.000).
- Analisis Buffer Radius untuk menyaring jangkauan spot pada radius 3 km, 5 km, dan 8 km secara visual di peta.
- Katalog menu, formulir pemesanan, ringkasan WhatsApp, serta halaman tabel data yang terintegrasi dengan basis data MySQL.

## 2. Teknologi Pembangun Produk

| Komponen | Teknologi | Fungsi |
| :--- | :--- | :--- |
| Frontend | HTML5, CSS3, JavaScript (ES6) | Struktur halaman, gaya responsif, dan logika aplikasi |
| UI Framework | Bootstrap 5.3.3 | Navigasi, tata letak grid, kartu, formulir, dan tabel responsif |
| Web Mapping | Leaflet.js 1.9.4 | Peta interaktif, basemap, rute, kontrol layer, dan buffer circle |
| Plugin Peta | Leaflet.markercluster 1.5.3 | Pengelompokan titik spot agar rapi di berbagai tingkat zoom |
| Plugin Peta | Leaflet.LocateControl 0.81.1 | Deteksi lokasi GPS pengguna langsung dari peta |
| Server Spasial | GeoServer | Publikasi layer brembrem:spot_viral_jogja (WMS dan WFS) |
| Routing dan Geocoding | OSRM dan Nominatim OSM | Rute jarak jaringan jalan raya dan pencarian lokasi area DIY |
| Backend dan Server | PHP (PDO) dan Apache (XAMPP / Laragon) | Endpoint REST API JSON dan proxy WFS GeoServer |
| Basis Data | MySQL (db_brembrem) | Penyimpanan relasional untuk 6 tabel data aplikasi |

## 3. Sumber Data

| Jenis Data | Sumber | Keterangan |
| :--- | :--- | :--- |
| Data Spasial Titik | spot_viral_jogja.shp (kompilasi mandiri) | 12 koordinat titik spot Yogyakarta (EPSG:4326 / WGS84) yang dipublikasikan melalui GeoServer |
| Data Atribut dan Transaksi | database/brembrem.sql | 12 spot, 39 menu, 3 mitra driver aktif, dan 3 data contoh order (BRM-DEMO-001 sampai BRM-DEMO-003) |
| Peta Dasar (Basemap) | OpenStreetMap dan CARTO Positron | Layer peta dasar tile.openstreetmap.org dan basemaps.cartocdn.com |
| Jaringan Jalan dan Alamat | OSRM dan Nominatim OpenStreetMap | Data rute jalan open-source dan pencarian lokasi dengan batas viewbox DIY (110.00,-7.54,110.84,-8.21) |

## 4. Struktur Program

```text
brembrem/
├── index.html                        Halaman beranda dan contoh struk tarif
├── README.md                         Dokumentasi repositori GitHub
├── api/                              Endpoint REST API (PHP PDO + JSON)
│   ├── config.php                    Koneksi MySQL (db_brembrem) dan header CORS
│   ├── get_spots.php                 Data titik spot dalam format GeoJSON
│   ├── get_wfs_spots.php             Proxy PHP untuk WFS GeoServer (antisipasi CORS)
│   ├── get_menus.php                 Data menu berdasarkan spot_id
│   ├── get_all_menus.php             Seluruh katalog menu dan pencarian
│   ├── get_drivers.php               Daftar mitra driver aktif
│   ├── get_orders.php                Riwayat pesanan dan item order
│   ├── save_order.php                Simpan pesanan baru (orders dan order_items)
│   └── save_contact.php              Simpan usulan spot atau pendaftaran driver
├── assets/
│   ├── images/
│   │   └── README.txt                Panduan foto kuliner (fallback SVG otomatis)
│   └── screenshots/                  Tambahkan manual untuk tangkapan layar README
│       ├── 01-beranda.png
│       ├── 02-peta-rute.png
│       ├── 03-order-tarif.png
│       ├── 04-data-tabel.png
│       └── 05-geoserver.png
├── css/
│   └── style.css                     Gaya visual kustom dan responsif
├── database/
│   └── brembrem.sql                  Skema 6 tabel dan data awal MySQL
├── js/
│   ├── main.js                       Konfigurasi global, rumus tarif, dan data fallback
│   ├── map.js                        Peta Leaflet, WMS/WFS, OSRM, Nominatim, dan buffer
│   ├── order.js                      Pilihan menu, hitung total, dan checkout
│   └── data.js                       Pemuatan dan tampilan tabel data MySQL
└── pages/
    ├── menu.html                     Peta WebGIS dan penentuan rute Titik A-B
    ├── order.html                    Pilih menu, rincian ongkir, dan simpan order
    ├── data.html                     Tabel data database (spot, menu, order, driver)
    ├── about.html                    Transparansi rumus tarif dan informasi layanan
    └── contact.html                  Form kontak, usulan spot, dan daftar driver
```

## 5. Tangkapan Layar Komponen Penting Produk

### a. Halaman Beranda

![Halaman Beranda BremBrem](assets/screenshots/01-beranda.png)

Menampilkan ringkasan layanan BremBrem, metrik tarif dasar, contoh struk transparan, dan navigasi ke peta interaktif.

### b. Peta Interaktif WebGIS, Layer GeoServer, dan Rute OSRM

![Peta Interaktif dan Rute](assets/screenshots/02-peta-rute.png)

Menampilkan panel penentuan rute Titik A-B, layer WMS GeoServer (brembrem:spot_viral_jogja), garis rute OSRM, opsi buffer radius, dan indikator status database MySQL.

### c. Halaman Pemesanan dan Kalkulasi Tarif

![Halaman Order dan Tarif](assets/screenshots/03-order-tarif.png)

Menampilkan daftar menu dari spot terpilih beserta rincian otomatis ongkir jarak, biaya dasar, biaya antre, dan total estimasi pembayaran.

### d. Halaman Data Tabel (Integrasi MySQL)

![Halaman Data Tabel](assets/screenshots/04-data-tabel.png)

Menampilkan ringkasan KPI dan isi tabel dari database MySQL (spots, menus, orders, dan drivers).

### e. Publikasi Layer Spasial di GeoServer

![Layer Preview GeoServer](assets/screenshots/05-geoserver.png)

Menampilkan pratinjau OpenLayers untuk layer brembrem:spot_viral_jogja pada workspace brembrem di GeoServer.

## 6. Cara Menjalankan di Lokal

1. Salin folder brembrem/ ke direktori server lokal (C:\xampp\htdocs\brembrem atau C:\laragon\www\brembrem), lalu nyalakan Apache dan MySQL.
2. Buka http://localhost/phpmyadmin, lalu import file database/brembrem.sql untuk membentuk database db_brembrem beserta 6 tabel dan data awal.
3. Sesuaikan $DB_PASS di api/config.php bila password MySQL lokal tidak kosong, dan ubah ADMIN_WA di js/main.js untuk mengarahkan checkout ke nomor WhatsApp yang diinginkan.
4. (Opsional) Jalankan GeoServer di port 8080, lalu publikasikan spot_viral_jogja.shp pada workspace brembrem sebagai brembrem:spot_viral_jogja. Jika GeoServer tidak aktif atau WFS terblokir CORS, sistem otomatis memakai data MySQL (dan fallback lokal bila server mati).
5. Buka aplikasi di browser melalui http://localhost/brembrem/index.html.