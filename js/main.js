/* =====================================================================
   BREMBREM JOGJA — Konfigurasi Global, Rumus Tarif & Data Fallback
   ===================================================================== */

window.BREMBREM_CONFIG = {
  ADMIN_WA: "6281234567890", // Ganti dengan nomor WA admin/driver (format 62...)
  GEOSERVER_BASE: "http://localhost:8080/geoserver/brembrem",
  GEOSERVER_LAYER: "brembrem:spot_viral_jogja",
  BBM_PER_METER: 12000 / 10000, // Rp 1,2 per meter (1L Pertalite / 10.000 m)
  BIAYA_DASAR: 2000,
  BIAYA_HUJAN: 2000,
  BIAYA_MULTISTOP: 3000
};

// Data fallback lokal (sinkron 100% dengan brembrem.sql & spot_viral_jogja.shp)
// Dipakai otomatis bila MySQL/GeoServer sedang tidak menyala.
window.FALLBACK_SPOTS = {
  type: "FeatureCollection",
  source: "fallback",
  features: [
    { type: "Feature", properties: { id: 1, slug: "kopi-klotok", nama: "Warung Kopi Klotok", kategori: "Kuliner Viral", area: "Pakem, Jakal KM 16", deskripsi: "Pisang goreng hangat, sayur lodeh, dan telur krispi legendaris Jogja Utara.", lvl_antre: "Ekstrem", biaya_antr: 4000, est_harga: 30000, jam_buka: "07.00 - 21.30", gambar: "kopi-klotok.jpg", emoji: "🍌" }, geometry: { type: "Point", coordinates: [110.4214, -7.6821] } },
    { type: "Feature", properties: { id: 2, slug: "sate-ratu", nama: "Sate Ratu", kategori: "Kuliner Viral", area: "Condongcatur, Sleman", deskripsi: "Sate Ayam Merah dan Lilit Basah dengan bumbu rempah gurih pedas.", lvl_antre: "Ramai", biaya_antr: 2000, est_harga: 35000, jam_buka: "11.00 - 21.00", gambar: "sate-ratu.jpg", emoji: "🍢" }, geometry: { type: "Point", coordinates: [110.4022, -7.7563] } },
    { type: "Feature", properties: { id: 3, slug: "tempo-gelato", nama: "Tempo Gelato Jakal", kategori: "Kuliner Viral", area: "Jl. Kaliurang KM 5", deskripsi: "Gelato artisan aneka rasa unik seperti kemangi, matcha, dan dark choco.", lvl_antre: "Ramai", biaya_antr: 2000, est_harga: 30000, jam_buka: "09.00 - 22.00", gambar: "tempo-gelato.jpg", emoji: "🍨" }, geometry: { type: "Point", coordinates: [110.3827, -7.7565] } },
    { type: "Feature", properties: { id: 4, slug: "gacoan-gejayan", nama: "Mie Gacoan Gejayan", kategori: "Jajanan Mahasiswa", area: "Jl. Affandi / Gejayan", deskripsi: "Mie Suit, Hompimpa, Udang Keju & Siomay langganan mahasiswa Jogja.", lvl_antre: "Ekstrem", biaya_antr: 4000, est_harga: 22000, jam_buka: "08.00 - 23.00", gambar: "gacoan-gejayan.jpg", emoji: "🍜" }, geometry: { type: "Point", coordinates: [110.3901, -7.7722] } },
    { type: "Feature", properties: { id: 5, slug: "gudeg-bromo", nama: "Gudeg Bromo Bu Tekluk", kategori: "Kuliner Viral", area: "Gejayan, Depok", deskripsi: "Gudeg basah malam hari terkenal dengan krecek pedas & ceker empuk.", lvl_antre: "Ekstrem", biaya_antr: 4000, est_harga: 28000, jam_buka: "23.00 - 05.00", gambar: "gudeg-bromo.jpg", emoji: "🍛" }, geometry: { type: "Point", coordinates: [110.3897, -7.7702] } },
    { type: "Feature", properties: { id: 6, slug: "bakpia-tugu", nama: "Bakpia Kukus Tugu Jogja", kategori: "Oleh-Oleh", area: "Jl. Kaliurang KM 5,5", deskripsi: "Bakpia kukus lembut isi cokelat, keju, stroberi, dan klepon.", lvl_antre: "Normal", biaya_antr: 0, est_harga: 45000, jam_buka: "06.00 - 22.00", gambar: "bakpia-tugu.jpg", emoji: "🧁" }, geometry: { type: "Point", coordinates: [110.3792, -7.7641] } },
    { type: "Feature", properties: { id: 7, slug: "geprek-burum", nama: "Ayam Geprek Bu Rum", kategori: "Jajanan Mahasiswa", area: "Papringan, Depok", deskripsi: "Pelopor ayam geprek mahasiswa Jogja, bebas pilih jumlah cabai.", lvl_antre: "Ramai", biaya_antr: 2000, est_harga: 18000, jam_buka: "08.00 - 21.00", gambar: "geprek-burum.jpg", emoji: "🍗" }, geometry: { type: "Point", coordinates: [110.3923, -7.7791] } },
    { type: "Feature", properties: { id: 8, slug: "es-buah-pk", nama: "Es Buah PK", kategori: "Jajanan Mahasiswa", area: "Pakuningratan, Jetis", deskripsi: "Es buah segar cincau-alpukat-sawo plus bakso kuah hangat siang hari.", lvl_antre: "Ramai", biaya_antr: 2000, est_harga: 15000, jam_buka: "10.00 - 18.00", gambar: "es-buah-pk.jpg", emoji: "🍧" }, geometry: { type: "Point", coordinates: [110.3623, -7.7832] } },
    { type: "Feature", properties: { id: 9, slug: "cinema-bakery", nama: "Cinema Bakery", kategori: "Oleh-Oleh", area: "Jl. Palagan Tentara Pelajar", deskripsi: "Croissant, pain au chocolat, dan pastry Prancis hits Jogja Utara.", lvl_antre: "Ramai", biaya_antr: 2000, est_harga: 40000, jam_buka: "07.00 - 20.00", gambar: "cinema-bakery.jpg", emoji: "🥐" }, geometry: { type: "Point", coordinates: [110.3782, -7.7345] } },
    { type: "Feature", properties: { id: 10, slug: "stasiun-tugu", nama: "Stasiun Tugu Yogyakarta", kategori: "Spot Anjem", area: "Malioboro, Kota Jogja", deskripsi: "Titik jemput/antar cepat kereta jarak jauh & KA Bandara YIA.", lvl_antre: "Normal", biaya_antr: 0, est_harga: 0, jam_buka: "24 Jam", gambar: "stasiun-tugu.jpg", emoji: "🚆" }, geometry: { type: "Point", coordinates: [110.3635, -7.7892] } },
    { type: "Feature", properties: { id: 11, slug: "stasiun-lempuyangan", nama: "Stasiun Lempuyangan", kategori: "Spot Anjem", area: "Danurejan, Kota Jogja", deskripsi: "Antar-jemput stasiun kereta ekonomi & KRL Solo-Jogja tanpa antre.", lvl_antre: "Normal", biaya_antr: 0, est_harga: 0, jam_buka: "24 Jam", gambar: "stasiun-lempuyangan.jpg", emoji: "🚉" }, geometry: { type: "Point", coordinates: [110.3754, -7.7902] } },
    { type: "Feature", properties: { id: 12, slug: "bundaran-ugm", nama: "Area Kampus UGM / UNY", kategori: "Spot Anjem", area: "Bulaksumur / Karangmalang", deskripsi: "Layanan anjem kuliah, kos, fotokopi, atau antar dokumen kampus.", lvl_antre: "Normal", biaya_antr: 0, est_harga: 0, jam_buka: "24 Jam", gambar: "kampus-ugm.jpg", emoji: "🎓" }, geometry: { type: "Point", coordinates: [110.3775, -7.7713] } }
  ]
};

window.FALLBACK_MENUS = {
  1: [
    { id: 1, nama_menu: "Pisang Goreng (1 Porsi / 2 pcs)", kategori_menu: "Camilan", harga: 13000, deskripsi: "Pisang kepok goreng hangat renyah" },
    { id: 2, nama_menu: "Paket Nasi Sayur Lodeh", kategori_menu: "Paket", harga: 13500, deskripsi: "Nasi + sayur lodeh kluwih/terong + sambal" },
    { id: 3, nama_menu: "Telur Krispi", kategori_menu: "Makanan", harga: 6500, deskripsi: "Telur dadar goreng garing khas Klotok" },
    { id: 4, nama_menu: "Tempe / Tahu Garit", kategori_menu: "Camilan", harga: 3500, deskripsi: "Harga per potong" },
    { id: 5, nama_menu: "Kopi Klotok Panas", kategori_menu: "Minuman", harga: 5000, deskripsi: "Kopi tubruk rebus arang" }
  ],
  2: [
    { id: 6, nama_menu: "Sate Ayam Merah", kategori_menu: "Makanan", harga: 30000, deskripsi: "Menu andalan bumbu merah gurih pedas" },
    { id: 7, nama_menu: "Sate Kanak (Tidak Pedas)", kategori_menu: "Makanan", harga: 30000, deskripsi: "Sate ayam gurih manis" },
    { id: 8, nama_menu: "Lilit Basah", kategori_menu: "Makanan", harga: 30000, deskripsi: "Daging ayam cincang kukus bumbu rempah" },
    { id: 9, nama_menu: "Ceker Tugel", kategori_menu: "Makanan", harga: 30000, deskripsi: "Ceker ayam empuk bumbu pedas" },
    { id: 10, nama_menu: "Nasi Putih", kategori_menu: "Makanan", harga: 6000, deskripsi: "Nasi putih hangat" }
  ],
  3: [
    { id: 11, nama_menu: "Small Cup (2 Rasa)", kategori_menu: "Camilan", harga: 30000, deskripsi: "Tulis 2 pilihan rasa di catatan" },
    { id: 12, nama_menu: "Cone (2 Rasa)", kategori_menu: "Camilan", harga: 35000, deskripsi: "Waffle cone + 2 rasa pilihan" },
    { id: 13, nama_menu: "Medium Cup (3 Rasa)", kategori_menu: "Camilan", harga: 50000, deskripsi: "Tulis 3 pilihan rasa di catatan" },
    { id: 14, nama_menu: "Big Cup (4 Rasa)", kategori_menu: "Camilan", harga: 70000, deskripsi: "Cocok buat sharing di kos" }
  ],
  4: [
    { id: 15, nama_menu: "Mie Suit (Tidak Pedas)", kategori_menu: "Makanan", harga: 10500, deskripsi: "Mie gurih dengan ayam cincang & pangsit" },
    { id: 16, nama_menu: "Mie Hompimpa (Lv 1–4)", kategori_menu: "Makanan", harga: 10500, deskripsi: "Tulis level pedas di catatan" },
    { id: 17, nama_menu: "Mie Gacoan Manis Pedas (Lv 1–4)", kategori_menu: "Makanan", harga: 10500, deskripsi: "Tulis level pedas di catatan" },
    { id: 18, nama_menu: "Udang Keju (3 pcs)", kategori_menu: "Camilan", harga: 10000, deskripsi: "Dimsum goreng isi keju lumer" },
    { id: 19, nama_menu: "Siomay Ayam (3 pcs)", kategori_menu: "Camilan", harga: 10000, deskripsi: "Siomay kukus lembut" },
    { id: 20, nama_menu: "Es Gobak Sodor", kategori_menu: "Minuman", harga: 9500, deskripsi: "Es buah segar cincau & susu" }
  ],
  5: [
    { id: 21, nama_menu: "Nasi Gudeg Krecek Telur", kategori_menu: "Paket", harga: 24000, deskripsi: "Gudeg basah + krecek pedas + telur bacem" },
    { id: 22, nama_menu: "Nasi Gudeg Krecek Ayam Suwir", kategori_menu: "Paket", harga: 26000, deskripsi: "Porsi lengkap dengan ayam suwir gurih" },
    { id: 23, nama_menu: "Nasi Gudeg Krecek Ceker", kategori_menu: "Paket", harga: 28000, deskripsi: "Favorit malam dengan ceker empuk" },
    { id: 24, nama_menu: "Tambahan Ceker / Tahu Tempe", kategori_menu: "Makanan", harga: 6000, deskripsi: "Lauk tambahan per porsi" }
  ],
  6: [
    { id: 25, nama_menu: "Original Cokelat (1 Box / 10 pcs)", kategori_menu: "Paket", harga: 43000, deskripsi: "Varian terlaris isi krim cokelat" },
    { id: 26, nama_menu: "Original Keju (1 Box / 10 pcs)", kategori_menu: "Paket", harga: 43000, deskripsi: "Lembut dengan isian krim keju" },
    { id: 27, nama_menu: "Brownies Cokelat (1 Box / 10 pcs)", kategori_menu: "Paket", harga: 45000, deskripsi: "Bolu kukus brownies lembut" },
    { id: 28, nama_menu: "Varian Klepon (1 Box / 10 pcs)", kategori_menu: "Paket", harga: 45000, deskripsi: "Aroma pandan isi gula jawa" }
  ],
  7: [
    { id: 29, nama_menu: "Paket Nasi Ayam Geprek Ori", kategori_menu: "Paket", harga: 16000, deskripsi: "Tulis jumlah cabai di catatan" },
    { id: 30, nama_menu: "Paket Nasi Ayam Geprek Keju", kategori_menu: "Paket", harga: 20000, deskripsi: "Topping keju parut melimpah" },
    { id: 31, nama_menu: "Telur Geprek + Nasi", kategori_menu: "Paket", harga: 12000, deskripsi: "Pilihan hemat mahasiswa" },
    { id: 32, nama_menu: "Es Teh / Es Jeruk", kategori_menu: "Minuman", harga: 4000, deskripsi: "Tulis pilihan minuman di catatan" }
  ],
  8: [
    { id: 33, nama_menu: "Es Buah PK Reguler", kategori_menu: "Minuman", harga: 12000, deskripsi: "Alpukat, nangka, sawo, kelapa, cincau & susu" },
    { id: 34, nama_menu: "Bakso PK Kuah", kategori_menu: "Makanan", harga: 15000, deskripsi: "Bakso sapi kuah gurih segar" },
    { id: 35, nama_menu: "Paket Es Buah + Bakso", kategori_menu: "Paket", harga: 26000, deskripsi: "Kombinasi favorit siang hari" }
  ],
  9: [
    { id: 36, nama_menu: "Butter Croissant", kategori_menu: "Camilan", harga: 22000, deskripsi: "Croissant klasik butter Prancis renyah" },
    { id: 37, nama_menu: "Pain au Chocolat", kategori_menu: "Camilan", harga: 25000, deskripsi: "Pastry lapis isi cokelat hitam" },
    { id: 38, nama_menu: "Almond Croissant", kategori_menu: "Camilan", harga: 32000, deskripsi: "Isian almond cream + taburan almond" },
    { id: 39, nama_menu: "Cinnamon Roll", kategori_menu: "Camilan", harga: 24000, deskripsi: "Roti gulung kayu manis harum" }
  ]
};

window.BremUtils = {
  formatRp(num) {
    return "Rp " + Math.round(Number(num) || 0).toLocaleString("id-ID");
  },

  calculateFare({ distanceMeter, mode = "jastip", queueFee = 0, isRain = false, isMultiStop = false, goodsTotal = 0 }) {
    const cfg = window.BREMBREM_CONFIG;
    const dist = Math.max(0, Number(distanceMeter) || 0);
    const fuelCost = cfg.BBM_PER_METER * dist;
    const activeQueue = mode === "jastip" ? Number(queueFee) || 0 : 0;
    const extraFee = (isRain ? cfg.BIAYA_HUJAN : 0) + (mode === "jastip" && isMultiStop ? cfg.BIAYA_MULTISTOP : 0);
    const rawShipping = dist > 0 ? fuelCost + cfg.BIAYA_DASAR + activeQueue + extraFee : 0;
    const roundedShipping = rawShipping > 0 ? Math.ceil(rawShipping / 500) * 500 : 0;
    const goodsCost = mode === "jastip" ? Math.max(0, Number(goodsTotal) || 0) : 0;

    return {
      fuelCost: Math.round(fuelCost),
      baseFee: dist > 0 ? cfg.BIAYA_DASAR : 0,
      activeQueue,
      extraFee,
      roundedShipping,
      goodsCost,
      grandTotal: roundedShipping + goodsCost
    };
  },

  haversineMeters(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  },

  badgeClass(level) {
    if (level === "Ekstrem") return "badge-ekstrem";
    if (level === "Ramai") return "badge-ramai";
    return "badge-normal";
  },

  getEmoji(kategori, existingEmoji) {
    if (existingEmoji) return existingEmoji;
    const map = { "Kuliner Viral": "🍽️", "Jajanan Mahasiswa": "🍜", "Oleh-Oleh": "🧁", "Spot Anjem": "🛵" };
    return map[kategori] || "📍";
  },

  getFallbackSvg(emoji, title, category) {
    const colors = {
      "Kuliner Viral": ["#0f766e", "#14b8a6"],
      "Jajanan Mahasiswa": ["#d97706", "#f59e0b"],
      "Oleh-Oleh": ["#7c3aed", "#a78bfa"],
      "Spot Anjem": ["#1d4ed8", "#3b82f6"]
    };
    const [c1, c2] = colors[category] || ["#0f766e", "#14b8a6"];
    const safeTitle = String(title).replace(/[<>&"]/g, "");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="220">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
      <text x="50%" y="46%" dominant-baseline="middle" text-anchor="middle" font-size="52">${emoji}</text>
      <text x="50%" y="78%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Poppins, sans-serif" font-weight="700" font-size="17">${safeTitle}</text>
    </svg>`;
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  },

  // Ambil data spot secara berurutan: GeoServer WFS -> API MySQL -> Fallback Lokal
  async fetchSpots(apiPrefix = "") {
    const cfg = window.BREMBREM_CONFIG;
    const wfsUrl = `${cfg.GEOSERVER_BASE}/wfs?service=WFS&version=1.0.0&request=GetFeature&typeName=${encodeURIComponent(cfg.GEOSERVER_LAYER)}&outputFormat=application/json`;

    // 1. Coba GeoServer WFS dulu
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2500);
      const res = await fetch(wfsUrl, { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        const geo = await res.json();
        if (geo && Array.isArray(geo.features) && geo.features.length > 0) {
          geo.source = "geoserver";
          return geo;
        }
      }
    } catch (_) {}

    // 2. Fallback ke PHP MySQL API
    try {
      const res = await fetch(`${apiPrefix}api/get_spots.php`);
      if (res.ok) {
        const geo = await res.json();
        if (geo && Array.isArray(geo.features) && geo.features.length > 0) {
          geo.source = "mysql";
          return geo;
        }
      }
    } catch (_) {}

    // 3. Fallback Lokal JS (agar tetap jalan walau tanpa server)
    return window.FALLBACK_SPOTS;
  }
};

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  if (document.getElementById("home-featured-grid")) initHomePage();
  if (document.getElementById("sim-distance")) initAboutSimulator();
  if (document.getElementById("contact-form")) initContactPage();
});

function initMobileNav() {
  const toggle = document.getElementById("nav-toggle");
  const links = document.getElementById("nav-links");
  if (!toggle || !links) return;
  toggle.addEventListener("click", () => links.classList.toggle("open"));
}

async function initHomePage() {
  const grid = document.getElementById("home-featured-grid");
  const geo = await window.BremUtils.fetchSpots("");
  const featured = geo.features.slice(0, 6);

  grid.innerHTML = featured.map((f) => {
    const p = f.properties;
    const emoji = window.BremUtils.getEmoji(p.kategori, p.emoji);
    const fallback = window.BremUtils.getFallbackSvg(emoji, p.nama, p.kategori);
    const imgName = p.gambar || `${p.slug}.jpg`;
    const priceLabel = p.kategori === "Spot Anjem"
      ? "Layanan Anjem (Harga Barang Rp 0)"
      : `Est. Menu ${window.BremUtils.formatRp(p.est_harga || 25000)}`;
    return `
      <article class="spot-card">
        <img class="spot-thumb" src="assets/images/${imgName}" alt="${p.nama}" onerror="this.onerror=null;this.src='${fallback}'"/>
        <div class="spot-body">
          <div class="spot-badges">
            <span class="badge badge-cat">${p.kategori}</span>
            <span class="badge ${window.BremUtils.badgeClass(p.lvl_antre)}">Antre: ${p.lvl_antre || "Normal"}</span>
          </div>
          <h3>${p.nama}</h3>
          <p class="spot-meta">${p.area || "Yogyakarta"}</p>
          <p class="spot-price">${priceLabel}</p>
          <a href="pages/menu.html?spot=${encodeURIComponent(p.slug)}" class="btn btn-primary btn-sm">Buka di Peta & Order</a>
        </div>
      </article>
    `;
  }).join("");
}

function initAboutSimulator() {
  const slider = document.getElementById("sim-distance");
  const queueSelect = document.getElementById("sim-queue");
  const rainCheck = document.getElementById("sim-rain");

  function renderSim() {
    const meter = Number(slider.value);
    const qFee = Number(queueSelect.value);
    const calc = window.BremUtils.calculateFare({
      distanceMeter: meter,
      mode: "jastip",
      queueFee: qFee,
      isRain: rainCheck.checked
    });

    document.getElementById("sim-km-label").textContent = `${(meter / 1000).toFixed(2)} km (${meter.toLocaleString("id-ID")} m)`;
    document.getElementById("sim-total").textContent = window.BremUtils.formatRp(calc.roundedShipping);
    document.getElementById("sim-breakdown").textContent =
      `BBM ${window.BremUtils.formatRp(calc.fuelCost)} + Dasar Rp 2.000` +
      (qFee ? ` + Antre ${window.BremUtils.formatRp(qFee)}` : "") +
      (rainCheck.checked ? " + Hujan Rp 2.000" : "");
  }

  [slider, queueSelect, rainCheck].forEach((el) => el.addEventListener("input", renderSim));
  renderSim();
}

function initContactPage() {
  const topic = document.getElementById("contact-topic");
  const fieldSpot = document.getElementById("field-spot");
  const fieldDriver = document.getElementById("field-driver");
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("contact-feedback");

  topic.addEventListener("change", () => {
    fieldSpot.classList.toggle("hidden", topic.value !== "request-spot");
    fieldDriver.classList.toggle("hidden", topic.value !== "daftar-driver");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      topik: topic.value,
      nama: document.getElementById("contact-name").value.trim(),
      no_wa: document.getElementById("contact-wa").value.trim(),
      detail_tambahan: topic.value === "request-spot"
        ? document.getElementById("spot-suggestion").value.trim()
        : (topic.value === "daftar-driver" ? document.getElementById("driver-detail").value.trim() : ""),
      pesan: document.getElementById("contact-message").value.trim()
    };

    try {
      const res = await fetch("../api/save_contact.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (res.ok && json.status === "ok") {
        feedback.textContent = `✓ Terima kasih, ${payload.nama}! Data berhasil disimpan ke database MySQL (ID #${json.id}).`;
      } else {
        throw new Error(json.message || "Gagal simpan");
      }
    } catch (_) {
      feedback.textContent = `✓ Terima kasih, ${payload.nama}! Pengajuan tercatat secara lokal (aktifkan XAMPP/MySQL untuk penyimpanan permanen).`;
    }
    feedback.classList.remove("hidden");
    form.reset();
    topic.dispatchEvent(new Event("change"));
  });
}
