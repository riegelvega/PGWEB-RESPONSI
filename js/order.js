/* =====================================================================
   BREMBREM JOGJA — Halaman Pilih Menu, Hitung Biaya & Simpan Order
   ===================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("order-checkout-form")) return;
  initOrderPage();
});

async function initOrderPage() {
  const U = window.BremUtils;
  const cfg = window.BREMBREM_CONFIG;

  // Ambil rute dari sessionStorage (dikirim dari pages/menu.html)
  const rawRoute = sessionStorage.getItem("brembrem_route");
  if (!rawRoute) {
    document.getElementById("empty-route-alert").classList.remove("hidden");
    document.getElementById("order-main-layout").classList.add("hidden");
    return;
  }

  const route = JSON.parse(rawRoute);
  const state = {
    mode: route.mode || "jastip",
    pointA: route.pointA,
    pointB: route.pointB,
    distanceMeter: Number(route.distanceMeter) || 0,
    menus: [],
    cart: {}, // { menuId: { menu_id, nama_menu, harga, qty } }
    hasSpotMenus: false
  };

  // Render ringkasan rute
  document.getElementById("sum-mode-badge").textContent = state.mode === "jastip" ? "MODE JASTIP" : "MODE ANJEM";
  document.getElementById("sum-point-a").textContent = state.pointA.name;
  document.getElementById("sum-point-b").textContent = state.pointB.name;
  document.getElementById("sum-distance").textContent = `${state.distanceMeter.toLocaleString("id-ID")} m (${(state.distanceMeter / 1000).toFixed(2)} km)`;

  const menuSection = document.getElementById("menu-picker-section");
  const manualPriceBox = document.getElementById("manual-price-box");
  const elManualPrice = document.getElementById("manual-item-price");
  const elOptRain = document.getElementById("opt-rain");
  const elOptMulti = document.getElementById("opt-multistop");
  const elWrapMulti = document.getElementById("wrap-multistop");

  if (state.mode === "anjem") {
    menuSection.classList.add("hidden");
    manualPriceBox.classList.add("hidden");
    elWrapMulti.classList.add("hidden");
    document.getElementById("row-queue").classList.add("hidden");
    document.getElementById("row-goods").classList.add("hidden");
  } else {
    // Coba muat daftar menu & harga dari MySQL API (fallback ke FALLBACK_MENUS)
    const spotId = state.pointA.spotId;
    const slug = state.pointA.slug;

    if (spotId || slug) {
      let loadedMenus = [];
      try {
        const param = spotId ? `spot_id=${spotId}` : `slug=${encodeURIComponent(slug)}`;
        const res = await fetch(`../api/get_menus.php?${param}`);
        if (res.ok) {
          const json = await res.json();
          if (json.status === "ok" && Array.isArray(json.menus) && json.menus.length > 0) {
            loadedMenus = json.menus;
            if (json.spot) {
              state.pointA.spotId = Number(json.spot.id);
              state.pointA.queueLevel = json.spot.level_antre;
              state.pointA.queueFee = Number(json.spot.biaya_antre) || 0;
            }
          }
        }
      } catch (_) {}

      if (!loadedMenus.length && spotId && window.FALLBACK_MENUS[spotId]) {
        loadedMenus = window.FALLBACK_MENUS[spotId];
      }

      if (loadedMenus.length > 0) {
        state.menus = loadedMenus;
        state.hasSpotMenus = true;
        renderMenuPicker(loadedMenus);
        manualPriceBox.classList.add("hidden");
      } else {
        menuSection.classList.add("hidden");
        manualPriceBox.classList.remove("hidden");
      }
    } else {
      // Titik beli custom (hasil pencarian alamat bebas)
      menuSection.classList.add("hidden");
      manualPriceBox.classList.remove("hidden");
    }
  }

  function renderMenuPicker(menus) {
    const grid = document.getElementById("menu-picker-grid");
    grid.innerHTML = "";

    menus.forEach((m) => {
      const mId = Number(m.id);
      const harga = Number(m.harga);
      const card = document.createElement("article");
      card.className = "menu-item-card";
      card.id = `menu-card-${mId}`;
      card.innerHTML = `
        <div>
          <span class="badge badge-cat">${m.kategori_menu || "Menu"}</span>
          <h4>${m.nama_menu}</h4>
          <p>${m.deskripsi || ""}</p>
        </div>
        <div class="menu-item-footer">
          <span class="menu-item-price">${U.formatRp(harga)}</span>
          <div class="qty-control">
            <button type="button" class="qty-btn" data-act="dec">−</button>
            <span class="qty-val" id="qty-val-${mId}">0</span>
            <button type="button" class="qty-btn" data-act="inc">+</button>
          </div>
        </div>
      `;

      const updateQty = (delta) => {
        const curr = state.cart[mId] ? state.cart[mId].qty : 0;
        const next = Math.max(0, curr + delta);
        if (next === 0) {
          delete state.cart[mId];
        } else {
          state.cart[mId] = { menu_id: mId, nama_menu: m.nama_menu, harga, qty: next };
        }
        document.getElementById(`qty-val-${mId}`).textContent = next;
        card.classList.toggle("selected", next > 0);
        updateReceipt();
      };

      card.querySelector('[data-act="dec"]').addEventListener("click", () => updateQty(-1));
      card.querySelector('[data-act="inc"]').addEventListener("click", () => updateQty(1));
      grid.appendChild(card);
    });
  }

  function getGoodsTotal() {
    if (state.mode === "anjem") return 0;
    if (state.hasSpotMenus) {
      return Object.values(state.cart).reduce((sum, item) => sum + item.harga * item.qty, 0);
    }
    return Math.max(0, Number(elManualPrice.value) || 0);
  }

  function updateReceipt() {
    const goodsTotal = getGoodsTotal();
    const queueFee = state.pointA.queueFee || 0;
    const queueLevel = state.pointA.queueLevel || "Normal";

    const calc = U.calculateFare({
      distanceMeter: state.distanceMeter,
      mode: state.mode,
      queueFee,
      isRain: elOptRain.checked,
      isMultiStop: elOptMulti.checked,
      goodsTotal
    });

    // Tampilkan ringkasan keranjang menu di struk
    const cartWrap = document.getElementById("rcp-cart-summary");
    const items = Object.values(state.cart);
    if (state.hasSpotMenus && items.length > 0) {
      cartWrap.classList.remove("hidden");
      cartWrap.innerHTML = items
        .map((it) => `<li><span>${it.qty}× ${it.nama_menu}</span><strong>${U.formatRp(it.qty * it.harga)}</strong></li>`)
        .join("");
    } else {
      cartWrap.classList.add("hidden");
      cartWrap.innerHTML = "";
    }

    document.getElementById("rcp-dist-badge").textContent = `${state.distanceMeter.toLocaleString("id-ID")} m`;
    document.getElementById("rcp-meter").textContent = state.distanceMeter.toLocaleString("id-ID");
    document.getElementById("rcp-fuel").textContent = U.formatRp(calc.fuelCost);
    document.getElementById("rcp-queue-label").textContent = queueLevel;
    document.getElementById("rcp-queue").textContent = U.formatRp(calc.activeQueue);

    const rowExtra = document.getElementById("row-extra");
    rowExtra.classList.toggle("hidden", calc.extraFee === 0);
    document.getElementById("rcp-extra").textContent = U.formatRp(calc.extraFee);

    document.getElementById("rcp-shipping").textContent = U.formatRp(calc.roundedShipping);
    document.getElementById("rcp-goods").textContent = U.formatRp(calc.goodsCost);
    document.getElementById("rcp-total").textContent = U.formatRp(calc.grandTotal);

    return calc;
  }

  [elManualPrice, elOptRain, elOptMulti].forEach((el) => el.addEventListener("input", updateReceipt));
  updateReceipt();

  // --- Submit Order: Simpan ke MySQL + Buka WhatsApp ---
  document.getElementById("order-checkout-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const items = Object.values(state.cart);

    if (state.mode === "jastip" && state.hasSpotMenus && items.length === 0) {
      alert("Silakan pilih minimal 1 menu di daftar menu sebelum checkout.");
      return;
    }

    const namaPemesan = document.getElementById("customer-name").value.trim();
    const waPemesan = document.getElementById("customer-wa").value.trim();
    const catatan = document.getElementById("order-notes").value.trim() || "-";
    const calc = updateReceipt();

    const orderPayload = {
      mode: state.mode,
      nama_pemesan: namaPemesan,
      no_wa_pemesan: waPemesan,
      spot_id: state.pointA.spotId || null,
      titik_jemput_nama: state.pointA.name,
      lat_jemput: state.pointA.lat,
      lng_jemput: state.pointA.lng,
      titik_antar_nama: state.pointB.name,
      lat_antar: state.pointB.lat,
      lng_antar: state.pointB.lng,
      jarak_meter: state.distanceMeter,
      biaya_bbm: calc.fuelCost,
      biaya_dasar: calc.baseFee,
      biaya_antre: calc.activeQueue,
      biaya_tambahan: calc.extraFee,
      total_ongkir: calc.roundedShipping,
      total_barang: calc.goodsCost,
      grand_total: calc.grandTotal,
      catatan,
      items
    };

    let kodeOrder = "BRM-LOCAL";
    let savedMsg = "Tersimpan lokal (nyalakan XAMPP/MySQL untuk simpan ke database).";

    try {
      const res = await fetch("../api/save_order.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload)
      });
      const json = await res.json();
      if (res.ok && json.status === "ok") {
        kodeOrder = json.kode_order;
        savedMsg = `Order #${kodeOrder} berhasil tersimpan di database MySQL.`;
      }
    } catch (_) {}

    const feedback = document.getElementById("order-feedback");
    feedback.textContent = `✓ ${savedMsg} Mengarahkan ke WhatsApp...`;
    feedback.classList.remove("hidden");

    const gmapsA = `https://maps.google.com/?q=${state.pointA.lat},${state.pointA.lng}`;
    const gmapsB = `https://maps.google.com/?q=${state.pointB.lat},${state.pointB.lng}`;

    const menuLines = items.length
      ? ["• *Pesanan Menu:*", ...items.map((it) => `   - ${it.qty}x ${it.nama_menu} (${U.formatRp(it.qty * it.harga)})`)]
      : [];

    const waText = [
      `Halo Admin BremBrem! Order *${state.mode.toUpperCase()}* (${kodeOrder}):`,
      `• *Pemesan:* ${namaPemesan} (${waPemesan})`,
      `• *Titik A (Jemput/Beli):* ${state.pointA.name}\n  ${gmapsA}`,
      `• *Titik B (Antar/Tujuan):* ${state.pointB.name}\n  ${gmapsB}`,
      ...menuLines,
      `• *Catatan:* ${catatan}`,
      `• *Jarak Rute:* ${state.distanceMeter.toLocaleString("id-ID")} m`,
      `• *Ongkir Transparan:* ${U.formatRp(calc.roundedShipping)}`,
      state.mode === "jastip" ? `• *Total Menu/Barang:* ${U.formatRp(calc.goodsCost)}` : null,
      `*TOTAL ESTIMASI: ${U.formatRp(calc.grandTotal)}* (0% potongan driver)`
    ].filter(Boolean).join("\n");

    window.open(`https://wa.me/${cfg.ADMIN_WA}?text=${encodeURIComponent(waText)}`, "_blank");
  });
}
