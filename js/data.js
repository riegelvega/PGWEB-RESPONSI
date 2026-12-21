/* =====================================================================
   BREMBREM JOGJA — Halaman Tabel Data Database (pages/data.html)
   Mengambil data dari API PHP MySQL, dengan fallback lokal untuk demo.
   ===================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("tbody-spots")) return;
  initDataPage();
});

function escapeHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function initDataPage() {
  const U = window.BremUtils;
  const elBadge = document.getElementById("db-status-badge");

  const state = { spots: [], orders: [] };

  const demoOrders = [
    {
      kode_order: "BRM-DEMO-001", mode: "jastip", nama_pemesan: "Raka Pratama", no_wa_pemesan: "081234500001",
      titik_jemput_nama: "Mie Gacoan Gejayan", titik_antar_nama: "Kos Pogung, Sleman",
      items_summary: "2x Mie Hompimpa (Lv 1–4), 1x Udang Keju (3 pcs)", catatan: "Level 2",
      jarak_meter: 3400, total_ongkir: 10500, grand_total: 41500, status_order: "Selesai", driver_nama: "Bagas Pratama"
    },
    {
      kode_order: "BRM-DEMO-002", mode: "anjem", nama_pemesan: "Nadia Putri", no_wa_pemesan: "081234500002",
      titik_jemput_nama: "Stasiun Tugu Yogyakarta", titik_antar_nama: "Area Kampus UGM / UNY",
      items_summary: "", catatan: "Tunggu pintu selatan",
      jarak_meter: 3800, total_ongkir: 7000, grand_total: 7000, status_order: "Diantar", driver_nama: "Rina Kartika"
    },
    {
      kode_order: "BRM-DEMO-003", mode: "jastip", nama_pemesan: "Bima Santoso", no_wa_pemesan: "081234500003",
      titik_jemput_nama: "Warung Kopi Klotok", titik_antar_nama: "Condongcatur, Sleman",
      items_summary: "2x Pisang Goreng (1 Porsi / 2 pcs), 1x Paket Nasi Sayur Lodeh", catatan: "Hujan rintik",
      jarak_meter: 9500, total_ongkir: 19500, grand_total: 59000, status_order: "Diproses", driver_nama: "Dimas Saputra"
    }
  ];

  async function loadAllData() {
    let mysqlLiveCount = 0;

    try {
      const res = await fetch("../api/get_spots.php");
      if (res.ok) {
        const json = await res.json();
        if (json.features) {
          state.spots = json.features;
          mysqlLiveCount++;
        }
      } else {
        throw new Error();
      }
    } catch (_) {
      state.spots = window.FALLBACK_SPOTS.features || [];
    }

    try {
      const res = await fetch("../api/get_orders.php");
      if (res.ok) {
        const json = await res.json();
        if (json.status === "ok") {
          state.orders = json.orders;
          mysqlLiveCount++;
        }
      } else {
        throw new Error();
      }
    } catch (_) {
      state.orders = demoOrders;
    }

    if (mysqlLiveCount >= 2) {
      elBadge.textContent = "Database MySQL Aktif";
      elBadge.classList.add("ok");
    } else {
      elBadge.textContent = "Mode Demo Lokal (Aktifkan XAMPP)";
      elBadge.classList.remove("ok");
    }

    document.getElementById("kpi-spots").textContent = state.spots.length;
    document.getElementById("kpi-orders").textContent = state.orders.length;

    renderSpots();
    renderOrders();
  }

  function renderSpots() {
    const q = document.getElementById("search-spots").value.trim().toLowerCase();
    const cat = document.getElementById("filter-spot-cat").value;
    const queue = document.getElementById("filter-spot-queue").value;
    const tbody = document.getElementById("tbody-spots");

    const rows = state.spots.filter((f) => {
      const p = f.properties;
      const matchQ = !q || [p.nama, p.area, p.alamat, p.kategori].some((v) => String(v || "").toLowerCase().includes(q));
      const matchCat = cat === "Semua" || p.kategori === cat;
      const matchQlvl = queue === "Semua" || (p.lvl_antre || "Normal") === queue;
      return matchQ && matchCat && matchQlvl;
    });

    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="text-center text-muted py-4">Tidak ada spot yang cocok.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows.map((f) => {
      const p = f.properties;
      const [lng, lat] = f.geometry.coordinates;
      return `
        <tr>
          <td class="fw-semibold">${escapeHtml(p.id)}</td>
          <td>
            <div class="fw-bold">${escapeHtml(p.nama)}</div>
            <small class="text-muted">${escapeHtml(p.alamat || p.deskripsi || "-")}</small>
          </td>
          <td><span class="badge badge-cat">${escapeHtml(p.kategori)}</span></td>
          <td>${escapeHtml(p.area || "-")}</td>
          <td class="small">${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}</td>
          <td>
            <span class="badge ${U.badgeClass(p.lvl_antre)}">${escapeHtml(p.lvl_antre || "Normal")}</span>
            <small class="d-block text-muted">+${U.formatRp(p.biaya_antr || 0)}</small>
          </td>
          <td class="small">${escapeHtml(p.jam_buka || "-")}</td>
          <td class="fw-semibold">${p.kategori === "Spot Anjem" ? "—" : U.formatRp(p.est_harga || 0)}</td>
          <td>
            <a href="menu.html?spot=${encodeURIComponent(p.slug || "")}" class="btn btn-primary btn-sm text-nowrap">Lihat di Peta</a>
          </td>
        </tr>
      `;
    }).join("");
  }

  function orderStatusClass(status) {
    if (status === "Selesai") return "text-bg-success";
    if (status === "Diantar") return "text-bg-primary";
    if (status === "Diproses") return "text-bg-warning";
    if (status === "Batal") return "text-bg-danger";
    return "text-bg-secondary";
  }

  function renderOrders() {
    const q = document.getElementById("search-orders").value.trim().toLowerCase();
    const mode = document.getElementById("filter-order-mode").value;
    const status = document.getElementById("filter-order-status").value;
    const tbody = document.getElementById("tbody-orders");

    const rows = state.orders.filter((o) => {
      const matchMode = mode === "Semua" || o.mode === mode;
      const matchStatus = status === "Semua" || o.status_order === status;
      const matchQ = !q || [o.kode_order, o.nama_pemesan, o.titik_jemput_nama, o.titik_antar_nama, o.items_summary]
        .some((v) => String(v || "").toLowerCase().includes(q));
      return matchMode && matchStatus && matchQ;
    });

    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="text-center text-muted py-4">Belum ada order tersimpan.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows.map((o) => `
      <tr>
        <td class="fw-bold small text-nowrap">${escapeHtml(o.kode_order)}</td>
        <td><span class="badge ${o.mode === "jastip" ? "badge-ramai" : "badge-cat"}">${escapeHtml((o.mode || "").toUpperCase())}</span></td>
        <td>
          <div class="fw-semibold">${escapeHtml(o.nama_pemesan)}</div>
          <small class="text-muted">${escapeHtml(o.no_wa_pemesan || "-")}</small>
        </td>
        <td class="small">
          <div><strong>A:</strong> ${escapeHtml(o.titik_jemput_nama)}</div>
          <div><strong>B:</strong> ${escapeHtml(o.titik_antar_nama)}</div>
        </td>
        <td class="small">
          <div>${escapeHtml(o.items_summary || (o.mode === "anjem" ? "Antar-Jemput Penumpang" : "Barang Custom"))}</div>
          <small class="text-muted">Catatan: ${escapeHtml(o.catatan || "-")}</small>
        </td>
        <td class="text-nowrap small">${(Number(o.jarak_meter || 0) / 1000).toFixed(2)} km</td>
        <td class="text-nowrap fw-semibold">${U.formatRp(o.total_ongkir)}</td>
        <td class="text-nowrap fw-bold" style="color:var(--primary-dark)">${U.formatRp(o.grand_total)}</td>
        <td><span class="badge ${orderStatusClass(o.status_order)}">${escapeHtml(o.status_order || "Menunggu")}</span></td>
      </tr>
    `).join("");
  }

  ["search-spots", "filter-spot-cat", "filter-spot-queue"].forEach((id) =>
    document.getElementById(id).addEventListener("input", renderSpots)
  );
  ["search-orders", "filter-order-mode", "filter-order-status"].forEach((id) =>
    document.getElementById(id).addEventListener("input", renderOrders)
  );
  document.getElementById("btn-refresh-db").addEventListener("click", loadAllData);

  loadAllData();
}
