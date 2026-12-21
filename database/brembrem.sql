-- =====================================================================
-- DATABASE BREMBREM JOGJA (MySQL / MariaDB)
-- ID & Slug pada tabel `spots` sinkron 100% dengan `spot_viral_jogja.shp`
-- =====================================================================

CREATE DATABASE IF NOT EXISTS db_brembrem
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_brembrem;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS menus;
DROP TABLE IF EXISTS drivers;
DROP TABLE IF EXISTS spot_requests;
DROP TABLE IF EXISTS spots;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. TABEL SPOT VIRAL & TITIK ANJEM (12 Lokasi Sinkron GeoServer)
CREATE TABLE spots (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) UNIQUE NOT NULL,
  nama VARCHAR(120) NOT NULL,
  kategori ENUM('Kuliner Viral', 'Jajanan Mahasiswa', 'Oleh-Oleh', 'Spot Anjem') NOT NULL,
  area VARCHAR(100) NOT NULL,
  alamat TEXT,
  deskripsi VARCHAR(255),
  latitude DECIMAL(10, 7) NOT NULL,
  longitude DECIMAL(10, 7) NOT NULL,
  level_antre ENUM('Normal', 'Ramai', 'Ekstrem') DEFAULT 'Normal',
  biaya_antre INT DEFAULT 0,
  estimasi_harga INT DEFAULT 0,
  jam_buka VARCHAR(50) DEFAULT '08.00 - 21.00',
  gambar VARCHAR(150) DEFAULT NULL,
  emoji VARCHAR(16) DEFAULT '📍',
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. TABEL DAFTAR MENU & HARGA PER SPOT
CREATE TABLE menus (
  id INT AUTO_INCREMENT PRIMARY KEY,
  spot_id INT NOT NULL,
  nama_menu VARCHAR(120) NOT NULL,
  kategori_menu ENUM('Makanan', 'Minuman', 'Camilan', 'Paket') DEFAULT 'Makanan',
  harga INT NOT NULL,
  deskripsi VARCHAR(255) DEFAULT NULL,
  is_available TINYINT(1) DEFAULT 1,
  FOREIGN KEY (spot_id) REFERENCES spots(id) ON DELETE CASCADE
);

-- 3. TABEL MITRA DRIVER
CREATE TABLE drivers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  no_wa VARCHAR(20) NOT NULL,
  domisili VARCHAR(100),
  kendaraan VARCHAR(80),
  status_aktif ENUM('Aktif', 'Nonaktif') DEFAULT 'Aktif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. TABEL TRANSAKSI ORDER
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode_order VARCHAR(32) UNIQUE NOT NULL,
  mode ENUM('jastip', 'anjem') NOT NULL,
  nama_pemesan VARCHAR(100) NOT NULL,
  no_wa_pemesan VARCHAR(20) NOT NULL,
  spot_id INT NULL,
  driver_id INT NULL,
  titik_jemput_nama VARCHAR(220) NOT NULL,
  lat_jemput DECIMAL(10, 7) NOT NULL,
  lng_jemput DECIMAL(10, 7) NOT NULL,
  titik_antar_nama VARCHAR(220) NOT NULL,
  lat_antar DECIMAL(10, 7) NOT NULL,
  lng_antar DECIMAL(10, 7) NOT NULL,
  jarak_meter INT NOT NULL,
  biaya_bbm INT NOT NULL,
  biaya_dasar INT DEFAULT 2000,
  biaya_antre INT DEFAULT 0,
  biaya_tambahan INT DEFAULT 0,
  total_ongkir INT NOT NULL,
  total_barang INT DEFAULT 0,
  grand_total INT NOT NULL,
  catatan TEXT,
  status_order ENUM('Menunggu', 'Diproses', 'Diantar', 'Selesai', 'Batal') DEFAULT 'Menunggu',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (spot_id) REFERENCES spots(id) ON DELETE SET NULL,
  FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE SET NULL
);

-- 5. TABEL RINCIAN ITEM MENU YANG DIPESAN
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  menu_id INT NULL,
  nama_menu_snapshot VARCHAR(120) NOT NULL,
  qty INT NOT NULL DEFAULT 1,
  harga_satuan INT NOT NULL,
  subtotal INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_id) REFERENCES menus(id) ON DELETE SET NULL
);

-- 6. TABEL FORM KONTAK (REQUEST SPOT / DAFTAR DRIVER / MASUKAN)
CREATE TABLE spot_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  topik ENUM('request-spot', 'daftar-driver', 'masukan') NOT NULL,
  nama VARCHAR(100) NOT NULL,
  no_wa VARCHAR(20) NOT NULL,
  detail_tambahan VARCHAR(255) DEFAULT NULL,
  pesan TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================================
-- SEED DATA: 12 SPOT JOGJA (ID 1–12 PERSIS SEPERTI SHAPEFILE)
-- =====================================================================
INSERT INTO spots (id, slug, nama, kategori, area, alamat, deskripsi, latitude, longitude, level_antre, biaya_antre, estimasi_harga, jam_buka, gambar, emoji) VALUES
(1, 'kopi-klotok', 'Warung Kopi Klotok', 'Kuliner Viral', 'Pakem, Jakal KM 16', 'Jl. Kaliurang KM 16, Pakembinangun, Sleman', 'Pisang goreng hangat, sayur lodeh, dan telur krispi legendaris Jogja Utara.', -7.6821000, 110.4214000, 'Ekstrem', 4000, 30000, '07.00 - 21.30', 'kopi-klotok.jpg', '🍌'),
(2, 'sate-ratu', 'Sate Ratu', 'Kuliner Viral', 'Condongcatur, Sleman', 'Jl. Sidomukti, Tiyosan, Condongcatur, Sleman', 'Sate Ayam Merah dan Lilit Basah dengan bumbu rempah gurih pedas.', -7.7563000, 110.4022000, 'Ramai', 2000, 35000, '11.00 - 21.00', 'sate-ratu.jpg', '🍢'),
(3, 'tempo-gelato', 'Tempo Gelato Jakal', 'Kuliner Viral', 'Jl. Kaliurang KM 5', 'Jl. Kaliurang KM 5,2, Caturtunggal, Sleman', 'Gelato artisan aneka rasa unik seperti kemangi, matcha, dan dark choco.', -7.7565000, 110.3827000, 'Ramai', 2000, 30000, '09.00 - 22.00', 'tempo-gelato.jpg', '🍨'),
(4, 'gacoan-gejayan', 'Mie Gacoan Gejayan', 'Jajanan Mahasiswa', 'Jl. Affandi / Gejayan', 'Jl. Affandi, Caturtunggal, Depok, Sleman', 'Mie Suit, Hompimpa, Udang Keju & Siomay langganan mahasiswa Jogja.', -7.7722000, 110.3901000, 'Ekstrem', 4000, 22000, '08.00 - 23.00', 'gacoan-gejayan.jpg', '🍜'),
(5, 'gudeg-bromo', 'Gudeg Bromo Bu Tekluk', 'Kuliner Viral', 'Gejayan, Depok', 'Jl. Affandi No.2A, Caturtunggal, Depok', 'Gudeg basah malam hari terkenal dengan krecek pedas & ceker empuk.', -7.7702000, 110.3897000, 'Ekstrem', 4000, 28000, '23.00 - 05.00', 'gudeg-bromo.jpg', '🍛'),
(6, 'bakpia-tugu', 'Bakpia Kukus Tugu Jogja', 'Oleh-Oleh', 'Jl. Kaliurang KM 5,5', 'Jl. Kaliurang KM 5,5, Caturtunggal, Sleman', 'Bakpia kukus lembut isi cokelat, keju, stroberi, dan klepon.', -7.7641000, 110.3792000, 'Normal', 0, 45000, '06.00 - 22.00', 'bakpia-tugu.jpg', '🧁'),
(7, 'geprek-burum', 'Ayam Geprek Bu Rum', 'Jajanan Mahasiswa', 'Papringan, Depok', 'Jl. Wulung, Papringan, Caturtunggal, Sleman', 'Pelopor ayam geprek mahasiswa Jogja, bebas pilih jumlah cabai.', -7.7791000, 110.3923000, 'Ramai', 2000, 18000, '08.00 - 21.00', 'geprek-burum.jpg', '🍗'),
(8, 'es-buah-pk', 'Es Buah PK', 'Jajanan Mahasiswa', 'Pakuningratan, Jetis', 'Jl. Pakuningratan No.76A, Cokrodiningratan', 'Es buah segar cincau-alpukat-sawo plus bakso kuah hangat siang hari.', -7.7832000, 110.3623000, 'Ramai', 2000, 15000, '10.00 - 18.00', 'es-buah-pk.jpg', '🍧'),
(9, 'cinema-bakery', 'Cinema Bakery', 'Oleh-Oleh', 'Jl. Palagan Tentara Pelajar', 'Jl. Yudistira, Wonorejo, Ngaglik, Sleman', 'Croissant, pain au chocolat, dan pastry Prancis hits Jogja Utara.', -7.7345000, 110.3782000, 'Ramai', 2000, 40000, '07.00 - 20.00', 'cinema-bakery.jpg', '🥐'),
(10, 'stasiun-tugu', 'Stasiun Tugu Yogyakarta', 'Spot Anjem', 'Malioboro, Kota Jogja', 'Jl. Margo Utomo No.1, Sosromenduran', 'Titik jemput/antar cepat kereta jarak jauh & KA Bandara YIA.', -7.7892000, 110.3635000, 'Normal', 0, 0, '24 Jam', 'stasiun-tugu.jpg', '🚆'),
(11, 'stasiun-lempuyangan', 'Stasiun Lempuyangan', 'Spot Anjem', 'Danurejan, Kota Jogja', 'Jl. Lempuyangan No.1, Bausasran, Danurejan', 'Antar-jemput stasiun kereta ekonomi & KRL Solo-Jogja tanpa antre.', -7.7902000, 110.3754000, 'Normal', 0, 0, '24 Jam', 'stasiun-lempuyangan.jpg', '🚉'),
(12, 'bundaran-ugm', 'Area Kampus UGM / UNY', 'Spot Anjem', 'Bulaksumur / Karangmalang', 'Jl. Pancasila, Bulaksumur, Caturtunggal', 'Layanan anjem kuliah, kos, fotokopi, atau antar dokumen kampus.', -7.7713000, 110.3775000, 'Normal', 0, 0, '24 Jam', 'kampus-ugm.jpg', '🎓');

-- =====================================================================
-- SEED DATA: DAFTAR MENU & HARGA (SPOT 1–9)
-- =====================================================================
INSERT INTO menus (spot_id, nama_menu, kategori_menu, harga, deskripsi) VALUES
-- 1. Warung Kopi Klotok
(1, 'Pisang Goreng (1 Porsi / 2 pcs)', 'Camilan', 13000, 'Pisang kepok goreng hangat renyah'),
(1, 'Paket Nasi Sayur Lodeh', 'Paket', 13500, 'Nasi + sayur lodeh kluwih/terong + sambal'),
(1, 'Telur Krispi', 'Makanan', 6500, 'Telur dadar goreng garing khas Klotok'),
(1, 'Tempe / Tahu Garit', 'Camilan', 3500, 'Harga per potong'),
(1, 'Kopi Klotok Panas', 'Minuman', 5000, 'Kopi tubruk rebus arang'),

-- 2. Sate Ratu
(2, 'Sate Ayam Merah', 'Makanan', 30000, 'Menu andalan bumbu merah gurih pedas'),
(2, 'Sate Kanak (Tidak Pedas)', 'Makanan', 30000, 'Sate ayam gurih manis ramah semua lidah'),
(2, 'Lilit Basah', 'Makanan', 30000, 'Daging ayam cincang kukus bumbu rempah'),
(2, 'Ceker Tugel', 'Makanan', 30000, 'Ceker ayam empuk bumbu pedas'),
(2, 'Nasi Putih', 'Makanan', 6000, 'Nasi putih hangat'),

-- 3. Tempo Gelato Jakal
(3, 'Small Cup (2 Rasa)', 'Camilan', 30000, 'Tulis 2 pilihan rasa di catatan'),
(3, 'Cone (2 Rasa)', 'Camilan', 35000, 'Waffle cone + 2 rasa pilihan'),
(3, 'Medium Cup (3 Rasa)', 'Camilan', 50000, 'Tulis 3 pilihan rasa di catatan'),
(3, 'Big Cup (4 Rasa)', 'Camilan', 70000, 'Cocok buat sharing di kos'),

-- 4. Mie Gacoan Gejayan
(4, 'Mie Suit (Tidak Pedas)', 'Makanan', 10500, 'Mie gurih dengan ayam cincang & pangsit'),
(4, 'Mie Hompimpa (Lv 1–4)', 'Makanan', 10500, 'Tulis level pedas di catatan'),
(4, 'Mie Gacoan Manis Pedas (Lv 1–4)', 'Makanan', 10500, 'Tulis level pedas di catatan'),
(4, 'Udang Keju (3 pcs)', 'Camilan', 10000, 'Dimsum goreng isi keju lumer'),
(4, 'Siomay Ayam (3 pcs)', 'Camilan', 10000, 'Siomay kukus lembut'),
(4, 'Es Gobak Sodor', 'Minuman', 9500, 'Es buah segar cincau & susu'),

-- 5. Gudeg Bromo Bu Tekluk
(5, 'Nasi Gudeg Krecek Telur', 'Paket', 24000, 'Gudeg basah + krecek pedas + telur bacem'),
(5, 'Nasi Gudeg Krecek Ayam Suwir', 'Paket', 26000, 'Porsi lengkap dengan ayam suwir gurih'),
(5, 'Nasi Gudeg Krecek Ceker', 'Paket', 28000, 'Favorit malam dengan ceker empuk'),
(5, 'Tambahan Ceker / Tahu Tempe', 'Makanan', 6000, 'Lauk tambahan per porsi'),

-- 6. Bakpia Kukus Tugu Jogja
(6, 'Original Cokelat (1 Box / 10 pcs)', 'Paket', 43000, 'Varian terlaris isi krim cokelat'),
(6, 'Original Keju (1 Box / 10 pcs)', 'Paket', 43000, 'Lembut dengan isian krim keju'),
(6, 'Brownies Cokelat (1 Box / 10 pcs)', 'Paket', 45000, 'Bolu kukus brownies lembut'),
(6, 'Varian Klepon (1 Box / 10 pcs)', 'Paket', 45000, 'Aroma pandan isi gula jawa'),

-- 7. Ayam Geprek Bu Rum
(7, 'Paket Nasi Ayam Geprek Ori', 'Paket', 16000, 'Tulis jumlah cabai di catatan'),
(7, 'Paket Nasi Ayam Geprek Keju', 'Paket', 20000, 'Topping keju parut melimpah'),
(7, 'Telur Geprek + Nasi', 'Paket', 12000, 'Pilihan hemat mahasiswa'),
(7, 'Es Teh / Es Jeruk', 'Minuman', 4000, 'Tulis pilihan minuman di catatan'),

-- 8. Es Buah PK
(8, 'Es Buah PK Reguler', 'Minuman', 12000, 'Alpukat, nangka, sawo, kelapa, cincau & susu'),
(8, 'Bakso PK Kuah', 'Makanan', 15000, 'Bakso sapi kuah gurih segar'),
(8, 'Paket Es Buah + Bakso', 'Paket', 26000, 'Kombinasi favorit siang hari'),

-- 9. Cinema Bakery
(9, 'Butter Croissant', 'Camilan', 22000, 'Croissant klasik butter Prancis renyah'),
(9, 'Pain au Chocolat', 'Camilan', 25000, 'Pastry lapis isi cokelat hitam'),
(9, 'Almond Croissant', 'Camilan', 32000, 'Isian almond cream + taburan almond'),
(9, 'Cinnamon Roll', 'Camilan', 24000, 'Roti gulung kayu manis harum');

-- SEED SAMPLE DRIVERS
INSERT INTO drivers (nama, no_wa, domisili, kendaraan, status_aktif) VALUES
('Bagas Pratama', '6281234567891', 'Pogung / UGM', 'Honda Beat Hitam', 'Aktif'),
('Rina Kartika', '6281234567892', 'Gejayan / UNY', 'Yamaha Mio M3', 'Aktif'),
('Dimas Saputra', '6281234567893', 'Condongcatur / UPN', 'Honda Vario 125', 'Aktif');

-- =====================================================================
-- SEED SAMPLE ORDERS & ORDER ITEMS (SINKRON DENGAN RUMUS BREMBREM)
-- =====================================================================
INSERT INTO orders (
  id, kode_order, mode, nama_pemesan, no_wa_pemesan, spot_id, driver_id,
  titik_jemput_nama, lat_jemput, lng_jemput,
  titik_antar_nama, lat_antar, lng_antar,
  jarak_meter, biaya_bbm, biaya_dasar, biaya_antre, biaya_tambahan,
  total_ongkir, total_barang, grand_total, catatan, status_order
) VALUES
(1, 'BRM-DEMO-001', 'jastip', 'Raka Pratama', '081234500001', 4, 1,
 'Mie Gacoan Gejayan (Jl. Affandi / Gejayan)', -7.7722000, 110.3901000,
 'Kos Pogung, Sleman', -7.7634000, 110.3761000,
 3400, 4080, 2000, 4000, 0,
 10500, 31000, 41500, 'Hompimpa level 2, tanpa daun bawang', 'Selesai'),
(2, 'BRM-DEMO-002', 'anjem', 'Nadia Putri', '081234500002', 10, 2,
 'Stasiun Tugu Yogyakarta (Malioboro, Kota Jogja)', -7.7892000, 110.3635000,
 'Area Kampus UGM / UNY', -7.7713000, 110.3775000,
 3800, 4560, 2000, 0, 0,
 7000, 0, 7000, 'Tunggu dekat pintu selatan', 'Diantar'),
(3, 'BRM-DEMO-003', 'jastip', 'Bima Santoso', '081234500003', 1, 3,
 'Warung Kopi Klotok (Pakem, Jakal KM 16)', -7.6821000, 110.4214000,
 'Condongcatur, Sleman', -7.7565000, 110.4020000,
 9500, 11400, 2000, 4000, 2000,
 19500, 39500, 59000, 'Hujan rintik, pisang goreng hangat', 'Diproses');

INSERT INTO order_items (order_id, menu_id, nama_menu_snapshot, qty, harga_satuan, subtotal) VALUES
(1, 16, 'Mie Hompimpa (Lv 1–4)', 2, 10500, 21000),
(1, 18, 'Udang Keju (3 pcs)', 1, 10000, 10000),
(3, 1, 'Pisang Goreng (1 Porsi / 2 pcs)', 2, 13000, 26000),
(3, 2, 'Paket Nasi Sayur Lodeh', 1, 13500, 13500);
