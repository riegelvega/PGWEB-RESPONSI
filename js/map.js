/* =====================================================================
   BREMBREM JOGJA — Full-Screen WebGIS Map Explorer (pages/menu.html)
   - Bebas atur Titik A (Jemput/Beli) & Titik B (Antar/Tujuan)
   - Search Bar Autocomplete (DB Spot + OSM Nominatim Jogja) di kedua titik
   - Tombol GPS "Lokasiku" di kedua titik + Tombol Tukar Arah (Swap)
   - Integrasi GeoServer WMS + WFS (fallback otomatis ke MySQL / Lokal)
   ===================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("fullscreen-map")) return;
  initFullScreenMap();
});

async function initFullScreenMap() {
  const cfg = window.BREMBREM_CONFIG;
  const U = window.BremUtils;

  const state = {
    mode: "jastip",       // 'jastip' | 'anjem'
    activePick: "A",      // 'A' | 'B' (mana yg diisi saat klik peta)
    pointA: null,         // { lat, lng, name, spotId, slug, queueLevel, queueFee }
    pointB: null,         // { lat, lng, name, spotId, slug, queueLevel, queueFee }
    distanceMeter: 0,
    routeMethod: "",
    spots: [],
    category: "Semua",
    radiusKm: 0,
    userCoords: null
  };

  // --- 1. Inisialisasi Peta Leaflet (Pusat Yogyakarta) ---
  const osmLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap contributors"
  });

  const cartoLight = L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap & CARTO"
  });

  const map = L.map("fullscreen-map", {
    center: [-7.768, 110.382],
    zoom: 12,
    zoomControl: false,
    layers: [osmLayer]
  });
  L.control.zoom({ position: "bottomright" }).addTo(map);

  // Plugin Leaflet 1: L.Control.Locate (Tombol GPS bawaan peta)
  if (typeof L.control.locate === "function") {
    L.control.locate({
      position: "bottomright",
      flyTo: true,
      strings: { title: "Temukan Lokasiku (GPS)" },
      locateOptions: { enableHighAccuracy: true, maxZoom: 15 }
    }).addTo(map);

    map.on("locationfound", (e) => {
      state.userCoords = { lat: e.latlng.lat, lng: e.latlng.lng };
    });
  }

  // --- 2. Layer WMS GeoServer (1 Layer Titik: brembrem:spot_viral_jogja) ---
  const geoServerWmsLayer = L.tileLayer.wms(`${cfg.GEOSERVER_BASE}/wms`, {
    layers: cfg.GEOSERVER_LAYER,
    format: "image/png",
    transparent: true,
    version: "1.1.0",
    attribution: "GeoServer WMS BremBrem"
  });

  // Plugin Leaflet 2: Leaflet.markercluster (mengelompokkan titik yang berdekatan)
  const interactiveSpotsLayer = (typeof L.markerClusterGroup === "function")
    ? L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 42 }).addTo(map)
    : L.layerGroup().addTo(map);

  L.control.layers(
    { "OpenStreetMap": osmLayer, "Peta Minimalis": cartoLight },
    {
      "Marker Cluster (WFS / DB)": interactiveSpotsLayer,
      "Layer WMS GeoServer": geoServerWmsLayer
    },
    { position: "topright" }
  ).addTo(map);

  let markerA = null;
  let markerB = null;
  let routeLine = null;
  let bufferCircle = null;

  const makePin = (cls, text) =>
    L.divIcon({
      className: "",
      html: `<div class="custom-pin ${cls}"><span>${text}</span></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -30]
    });

  // --- DOM Elements ---
  const elInputA = document.getElementById("input-point-a");
  const elInputB = document.getElementById("input-point-b");
  const elListA = document.getElementById("ac-list-a");
  const elListB = document.getElementById("ac-list-b");
  const elBoxA = document.getElementById("field-box-a");
  const elBoxB = document.getElementById("field-box-b");
  const elLabelA = document.getElementById("label-text-a");
  const elLabelB = document.getElementById("label-text-b");
  const elSourceBadge = document.getElementById("data-source-badge");
  const elRouteReady = document.getElementById("route-ready-box");
  const elHelperHint = document.getElementById("helper-hint");

  // --- 3. Load Spots dari GeoServer WFS -> MySQL -> Fallback ---
  const geoData = await U.fetchSpots("../");
  state.spots = geoData.features || [];

  if (geoData.source === "geoserver") {
    elSourceBadge.textContent = "GeoServer WFS Aktif";
    elSourceBadge.classList.add("ok");
  } else if (geoData.source === "mysql") {
    elSourceBadge.textContent = "Database MySQL Aktif";
    elSourceBadge.classList.add("ok");
  } else {
    elSourceBadge.textContent = "Mode Demo Lokal";
  }

  // --- 4. Mode Switcher (Jastip vs Anjem) ---
  function setMode(mode) {
    state.mode = mode;
    document.getElementById("tab-jastip").classList.toggle("active", mode === "jastip");
    document.getElementById("tab-anjem").classList.toggle("active", mode === "anjem");

    if (mode === "jastip") {
      elLabelA.textContent = "Titik A • Lokasi Beli / Spot Jastip";
      elLabelB.textContent = "Titik B • Lokasi Antar (Tujuan)";
      elInputA.placeholder = "Cari spot viral atau alamat toko di Jogja...";
      elInputB.placeholder = "Cari alamat antar / kos / klik Lokasiku...";
    } else {
      elLabelA.textContent = "Titik A • Lokasi Jemput";
      elLabelB.textContent = "Titik B • Lokasi Tujuan";
      elInputA.placeholder = "Cari titik jemput atau klik Lokasiku...";
      elInputB.placeholder = "Cari tujuan (Stasiun, Kampus, Mall)...";
    }
    updateRoutePreviewBox();
  }

  document.getElementById("tab-jastip").addEventListener("click", () => setMode("jastip"));
  document.getElementById("tab-anjem").addEventListener("click", () => setMode("anjem"));

  // --- 5. Active Pick Selector (Klik peta mengisi A atau B) ---
  function setActivePick(target) {
    state.activePick = target;
    elBoxA.classList.toggle("active-pick", target === "A");
    elBoxB.classList.toggle("active-pick", target === "B");
    document.getElementById("btn-pick-a").classList.toggle("active", target === "A");
    document.getElementById("btn-pick-b").classList.toggle("active", target === "B");
  }

  document.getElementById("btn-pick-a").addEventListener("click", () => setActivePick("A"));
  document.getElementById("btn-pick-b").addEventListener("click", () => setActivePick("B"));
  elInputA.addEventListener("focus", () => setActivePick("A"));
  elInputB.addEventListener("focus", () => setActivePick("B"));

  // --- 6. Set Point A / B ---
  function assignPoint(target, pointObj, panMap = true) {
    if (target === "A") {
      state.pointA = pointObj;
      elInputA.value = pointObj.name;
      if (markerA) map.removeLayer(markerA);
      markerA = L.marker([pointObj.lat, pointObj.lng], { icon: makePin("pin-a", "A") })
        .addTo(map)
        .bindPopup(`<strong>Titik A:</strong> ${pointObj.name}`);
      if (!state.pointB) setActivePick("B");
    } else {
      state.pointB = pointObj;
      elInputB.value = pointObj.name;
      if (markerB) map.removeLayer(markerB);
      markerB = L.marker([pointObj.lat, pointObj.lng], { icon: makePin("pin-b", "B") })
        .addTo(map)
        .bindPopup(`<strong>Titik B:</strong> ${pointObj.name}`);
      if (!state.pointA) setActivePick("A");
    }

    if (panMap && (!state.pointA || !state.pointB)) {
      map.setView([pointObj.lat, pointObj.lng], 14);
    }
    computeRoute();
  }

  // --- 7. Swap Titik A <-> Titik B ---
  document.getElementById("btn-swap-points").addEventListener("click", () => {
    const tempA = state.pointA;
    const tempB = state.pointB;
    state.pointA = tempB;
    state.pointB = tempA;

    if (markerA) map.removeLayer(markerA);
    if (markerB) map.removeLayer(markerB);
    markerA = null;
    markerB = null;

    if (state.pointA) {
      elInputA.value = state.pointA.name;
      markerA = L.marker([state.pointA.lat, state.pointA.lng], { icon: makePin("pin-a", "A") })
        .addTo(map).bindPopup(`<strong>Titik A:</strong> ${state.pointA.name}`);
    } else {
      elInputA.value = "";
    }

    if (state.pointB) {
      elInputB.value = state.pointB.name;
      markerB = L.marker([state.pointB.lat, state.pointB.lng], { icon: makePin("pin-b", "B") })
        .addTo(map).bindPopup(`<strong>Titik B:</strong> ${state.pointB.name}`);
    } else {
      elInputB.value = "";
    }

    computeRoute();
  });

  // --- 8. Tombol GPS "Lokasiku" untuk Masing-Masing Titik (A maupun B!) ---
  function locateForTarget(target) {
    if (!navigator.geolocation) {
      alert("Browser tidak mendukung GPS. Silakan klik langsung di peta.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        state.userCoords = { lat, lng };
        assignPoint(target, {
          lat,
          lng,
          name: `Lokasiku (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
          spotId: null,
          slug: null,
          queueLevel: "Normal",
          queueFee: 0
        });
        drawBuffer();
      },
      () => {
        alert("Izin lokasi ditolak. Titik diset sementara ke area UGM; kamu tetap bisa geser/klik peta.");
        state.userCoords = { lat: -7.7713, lng: 110.3775 };
        assignPoint(target, {
          lat: -7.7713,
          lng: 110.3775,
          name: "Lokasiku — Area UGM (Default)",
          spotId: null,
          slug: null,
          queueLevel: "Normal",
          queueFee: 0
        });
        drawBuffer();
      }
    );
  }

  document.getElementById("btn-gps-a").addEventListener("click", () => locateForTarget("A"));
  document.getElementById("btn-gps-b").addEventListener("click", () => locateForTarget("B"));

  // Klik bebas di peta mengisi titik yang sedang aktif (A atau B)
  map.on("click", (e) => {
    const { lat, lng } = e.latlng;
    assignPoint(state.activePick, {
      lat,
      lng,
      name: `Pin Peta (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
      spotId: null,
      slug: null,
      queueLevel: "Normal",
      queueFee: 0
    }, false);
  });

  // --- 9. Search Bar Autocomplete (Spot DB + OSM Nominatim Jogja) ---
  function setupAutocomplete(inputEl, listEl, target) {
    let debounceTimer = null;

    const renderResults = (query, osmResults = []) => {
      const q = query.trim().toLowerCase();
      const dbMatches = state.spots.filter((f) => {
        const p = f.properties;
        return (
          !q ||
          (p.nama || "").toLowerCase().includes(q) ||
          (p.area || "").toLowerCase().includes(q) ||
          (p.kategori || "").toLowerCase().includes(q)
        );
      }).slice(0, 6);

      listEl.innerHTML = "";
      if (!dbMatches.length && !osmResults.length) {
        listEl.classList.add("hidden");
        return;
      }

      dbMatches.forEach((f) => {
        const p = f.properties;
        const [lng, lat] = f.geometry.coordinates;
        const li = document.createElement("li");
        li.className = "autocomplete-item";
        li.innerHTML = `
          <strong>${p.nama} <span class="ac-tag ac-tag-db">${p.kategori}</span></strong>
          <small>${p.area || "Yogyakarta"} • Antre: ${p.lvl_antre || "Normal"}</small>
        `;
        li.addEventListener("mousedown", (ev) => {
          ev.preventDefault();
          if (target === "A" && p.kategori === "Spot Anjem") setMode("anjem");
          else if (target === "A" && p.kategori !== "Spot Anjem") setMode("jastip");

          assignPoint(target, {
            lat,
            lng,
            name: `${p.nama} (${p.area || "Jogja"})`,
            spotId: p.id || null,
            slug: p.slug || null,
            queueLevel: p.lvl_antre || "Normal",
            queueFee: Number(p.biaya_antr) || 0
          });
          listEl.classList.add("hidden");
        });
        listEl.appendChild(li);
      });

      osmResults.forEach((item) => {
        const li = document.createElement("li");
        li.className = "autocomplete-item";
        const shortName = item.display_name.split(",").slice(0, 3).join(", ");
        li.innerHTML = `
          <strong>${shortName} <span class="ac-tag ac-tag-osm">Peta Jogja</span></strong>
          <small>${item.display_name}</small>
        `;
        li.addEventListener("mousedown", (ev) => {
          ev.preventDefault();
          assignPoint(target, {
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon),
            name: shortName,
            spotId: null,
            slug: null,
            queueLevel: "Normal",
            queueFee: 0
          });
          listEl.classList.add("hidden");
        });
        listEl.appendChild(li);
      });

      listEl.classList.remove("hidden");
    };

    inputEl.addEventListener("focus", () => renderResults(inputEl.value));
    inputEl.addEventListener("blur", () => setTimeout(() => listEl.classList.add("hidden"), 180));

    inputEl.addEventListener("input", () => {
      const q = inputEl.value.trim();
      renderResults(q);
      clearTimeout(debounceTimer);
      if (q.length < 3) return;

      debounceTimer = setTimeout(async () => {
        try {
          // Pencarian alamat bebas khusus area DIY (viewbox Jogja)
          const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=id&viewbox=110.00,-7.54,110.84,-8.21&bounded=1&q=${encodeURIComponent(q + " Yogyakarta")}`;
          const res = await fetch(url, { headers: { Accept: "application/json" } });
          if (res.ok) {
            const osmData = await res.json();
            renderResults(q, osmData);
          }
        } catch (_) {}
      }, 400);
    });
  }

  setupAutocomplete(elInputA, elListA, "A");
  setupAutocomplete(elInputB, elListB, "B");

  // --- 10. Render Marker Spot + Quick Chips + Buffer ---
  function renderSpotMarkers() {
    interactiveSpotsLayer.clearLayers();
    const chipsWrap = document.getElementById("quick-spots-chips");
    chipsWrap.innerHTML = "";

    const refPoint = state.userCoords || state.pointA || state.pointB || { lat: -7.7713, lng: 110.3775 };

    const filtered = state.spots.filter((f) => {
      const p = f.properties;
      const [lng, lat] = f.geometry.coordinates;
      const matchCat = state.category === "Semua" || p.kategori === state.category;
      const dist = U.haversineMeters(refPoint.lat, refPoint.lng, lat, lng);
      const matchRad = state.radiusKm === 0 || dist <= state.radiusKm * 1000;
      return matchCat && matchRad;
    });

    filtered.forEach((f) => {
      const p = f.properties;
      const [lng, lat] = f.geometry.coordinates;
      const emoji = U.getEmoji(p.kategori, p.emoji);

      const marker = L.marker([lat, lng], { icon: makePin("pin-spot", emoji) });
      interactiveSpotsLayer.addLayer(marker);
      marker.bindPopup(`
        <div style="min-width:190px">
          <strong>${p.nama}</strong><br/>
          <small>${p.area || "Yogyakarta"} • Antre: ${p.lvl_antre || "Normal"}</small>
          <div style="display:flex;gap:6px;margin-top:8px">
            <button type="button" class="btn btn-accent btn-sm" style="flex:1;padding:4px 6px;font-size:12px" onclick="window.bremAssignSpot('${p.slug}', 'A')">Set Titik A</button>
            <button type="button" class="btn btn-primary btn-sm" style="flex:1;padding:4px 6px;font-size:12px" onclick="window.bremAssignSpot('${p.slug}', 'B')">Set Titik B</button>
          </div>
        </div>
      `);

      // Quick chips untuk 6 spot pertama
      if (chipsWrap.children.length < 6) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "spot-chip";
        chip.textContent = p.nama;
        chip.addEventListener("click", () => window.bremAssignSpot(p.slug, state.activePick));
        chipsWrap.appendChild(chip);
      }
    });
  }

  window.bremAssignSpot = (slug, target) => {
    const found = state.spots.find((f) => f.properties.slug === slug);
    if (!found) return;
    const p = found.properties;
    const [lng, lat] = found.geometry.coordinates;

    if (target === "A") {
      setMode(p.kategori === "Spot Anjem" ? "anjem" : "jastip");
    }
    assignPoint(target, {
      lat,
      lng,
      name: `${p.nama} (${p.area || "Jogja"})`,
      spotId: p.id || null,
      slug: p.slug,
      queueLevel: p.lvl_antre || "Normal",
      queueFee: Number(p.biaya_antr) || 0
    });
    map.closePopup();
  };

  function drawBuffer() {
    if (bufferCircle) map.removeLayer(bufferCircle);
    if (state.radiusKm > 0) {
      const center = state.userCoords || state.pointA || state.pointB || { lat: -7.7713, lng: 110.3775 };
      bufferCircle = L.circle([center.lat, center.lng], {
        radius: state.radiusKm * 1000,
        color: "#0f766e",
        fillColor: "#14b8a6",
        fillOpacity: 0.12,
        weight: 2
      }).addTo(map);
      map.fitBounds(bufferCircle.getBounds(), { padding: [30, 30] });
    }
    renderSpotMarkers();
  }

  document.getElementById("map-category-filter").addEventListener("change", (e) => {
    state.category = e.target.value;
    renderSpotMarkers();
  });
  document.getElementById("map-radius-filter").addEventListener("change", (e) => {
    state.radiusKm = Number(e.target.value);
    drawBuffer();
  });

  // --- 11. Hitung Rute Jalan OSRM + Fallback ---
  async function computeRoute() {
    if (!state.pointA || !state.pointB) {
      state.distanceMeter = 0;
      if (routeLine) map.removeLayer(routeLine);
      updateRoutePreviewBox();
      return;
    }

    const { lat: lat1, lng: lng1 } = state.pointA;
    const { lat: lat2, lng: lng2 } = state.pointB;

    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${lng1},${lat1};${lng2},${lat2}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("OSRM busy");
      const data = await res.json();
      if (!data.routes || !data.routes.length) throw new Error("No route");

      state.distanceMeter = Math.round(data.routes[0].distance);
      state.routeMethod = "Rute Jalan OSRM";
      if (routeLine) map.removeLayer(routeLine);
      const coords = data.routes[0].geometry.coordinates.map(([cLng, cLat]) => [cLat, cLng]);
      routeLine = L.polyline(coords, { color: "#0f766e", weight: 5, opacity: 0.9 }).addTo(map);
      map.fitBounds(routeLine.getBounds(), { padding: [70, 70] });
    } catch (_) {
      const straight = U.haversineMeters(lat1, lng1, lat2, lng2);
      state.distanceMeter = Math.round(straight * 1.3);
      state.routeMethod = "Estimasi Jarak Jalan";
      if (routeLine) map.removeLayer(routeLine);
      routeLine = L.polyline([[lat1, lng1], [lat2, lng2]], { color: "#f59e0b", weight: 4, dashArray: "8, 8" }).addTo(map);
      map.fitBounds(routeLine.getBounds(), { padding: [70, 70] });
    }
    updateRoutePreviewBox();
  }

  function updateRoutePreviewBox() {
    if (!state.pointA || !state.pointB || state.distanceMeter <= 0) {
      elRouteReady.classList.add("hidden");
      elHelperHint.classList.remove("hidden");
      return;
    }
    const queueFee = state.pointA.queueFee || 0;
    const calc = U.calculateFare({
      distanceMeter: state.distanceMeter,
      mode: state.mode,
      queueFee
    });

    document.getElementById("preview-dist").textContent = `${(state.distanceMeter / 1000).toFixed(2)} km (${state.distanceMeter.toLocaleString("id-ID")} m)`;
    document.getElementById("preview-ongkir").textContent = U.formatRp(calc.roundedShipping);
    document.getElementById("preview-method").textContent = state.routeMethod + (state.mode === "jastip" && queueFee ? ` • Termasuk antre` : "");
    document.getElementById("btn-go-order").textContent =
      state.mode === "jastip" ? "Lanjut Pilih Menu & Hitung Biaya →" : "Lanjut Rincian Biaya Anjem →";

    elHelperHint.classList.add("hidden");
    elRouteReady.classList.remove("hidden");
  }

  // --- 12. Pindah ke Halaman Perhitungan Biaya & Menu (pages/order.html) ---
  document.getElementById("btn-go-order").addEventListener("click", () => {
    const payload = {
      mode: state.mode,
      pointA: state.pointA,
      pointB: state.pointB,
      distanceMeter: state.distanceMeter,
      routeMethod: state.routeMethod
    };
    sessionStorage.setItem("brembrem_route", JSON.stringify(payload));
    const qSpot = state.pointA.slug ? `?spot=${encodeURIComponent(state.pointA.slug)}` : "";
    window.location.href = `order.html${qSpot}`;
  });

  renderSpotMarkers();

  // Jika datang dari Landing Page (?spot=kopi-klotok)
  const initialSpot = new URLSearchParams(window.location.search).get("spot");
  if (initialSpot) {
    window.bremAssignSpot(initialSpot, "A");
  }
}
