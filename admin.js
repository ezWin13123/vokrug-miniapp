const STATUSES = ["Все", "Новый", "В работе", "Отправлен", "Выполнен", "Отменён"];

let activeStatus = "Все";
let searchQ = "";
let cachedOrders = [];
let cachedProducts = [];
let editingProductId = null;
let formImages = [];
let formSizeChart = [
  { size: "S", chest: "54 см", length: "69 см", sleeve: "22 см", height: "160–170 см" },
  { size: "M", chest: "57 см", length: "72 см", sleeve: "23 см", height: "170–178 см" },
  { size: "L", chest: "60 см", length: "75 см", sleeve: "24 см", height: "178–186 см" },
  { size: "XL", chest: "63 см", length: "78 см", sleeve: "25 см", height: "186–195 см" },
];

const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg) {
  tg.ready();
  tg.expand();
}

async function fetchOrders() {
  try {
    const res = await fetch("/api/orders");
    if (res.ok) {
      const data = await res.json();
      cachedOrders = data.orders || [];
      localStorage.setItem("vokrug_orders", JSON.stringify(cachedOrders));
      return cachedOrders;
    }
  } catch (_) {}
  cachedOrders = JSON.parse(localStorage.getItem("vokrug_orders") || "[]");
  return cachedOrders;
}

async function fetchProducts() {
  try {
    const res = await fetch("/api/products");
    if (res.ok) {
      const data = await res.json();
      cachedProducts = data.products || [];
      return cachedProducts;
    }
  } catch (_) {}
  return cachedProducts;
}

async function loadSettings() {
  try {
    const res = await fetch("/api/settings");
    if (!res.ok) return;
    const s = await res.json();
    const badge = document.getElementById("tgStatusBadge");
    if (s.hasToken) {
      badge.textContent = "Подключён";
      badge.className = "status-badge st-Выполнен";
    } else {
      badge.textContent = "Не настроен";
      badge.className = "status-badge st-Новый";
    }
    if (s.botTokenMasked) {
      document.getElementById("botTokenInput").placeholder = `Сохранён: ${s.botTokenMasked}`;
    }
    if (s.adminChatIds) {
      document.getElementById("adminChatInput").value = s.adminChatIds;
    }
  } catch (_) {}
}

function formatPrice(num) {
  return Number(num || 0).toLocaleString("ru-RU") + " ₽";
}

function renderStats(orders) {
  const newCount = orders.filter((o) => o.status === "Новый").length;
  const workCount = orders.filter((o) => o.status === "В работе" || o.status === "Отправлен").length;
  const doneSum = orders
    .filter((o) => o.status !== "Отменён")
    .reduce((acc, o) => acc + (o.total || 0), 0);

  document.getElementById("statsGrid").innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Всего заказов</div>
      <div class="stat-val">${orders.length}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Новые</div>
      <div class="stat-val" style="color:var(--red);">${newCount}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">В работе</div>
      <div class="stat-val" style="color:#c2410c;">${workCount}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Сумма</div>
      <div class="stat-val" style="color:var(--emerald);">${formatPrice(doneSum)}</div>
    </div>
  `;
}

function renderStatusTabs() {
  const wrap = document.getElementById("statusTabs");
  wrap.innerHTML = STATUSES.map(
    (s) =>
      `<button class="tab-btn ${s === activeStatus ? "active" : ""}" data-status="${s}">${s}</button>`
  ).join("");

  wrap.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeStatus = btn.dataset.status;
      renderOrdersUI();
    });
  });
}

function renderOrders(orders) {
  const list = document.getElementById("ordersList");
  const filtered = orders.filter((o) => {
    const matchS = activeStatus === "Все" || o.status === activeStatus;
    const hay = `${o.id} ${o.name} ${o.contact} ${o.delivery}`.toLowerCase();
    const matchQ = !searchQ || hay.includes(searchQ);
    return matchS && matchQ;
  });

  if (!filtered.length) {
    list.innerHTML = `<div style="text-align:center;padding:36px 12px;color:var(--muted);font-weight:700;">Заказов пока нет</div>`;
    return;
  }

  list.innerHTML = filtered
    .map((o) => {
      const stClass = "st-" + o.status.replace(/\s+/g, "_");
      const itemsHtml = (o.items || [])
        .map(
          (it) =>
            `<div>• <strong>${it.title}</strong> — размер <strong>${it.size}</strong> × ${it.qty} (${formatPrice(it.price * it.qty)})</div>`
        )
        .join("");

      const tgHandle = o.contact && o.contact.startsWith("@") ? o.contact.slice(1) : "";
      const tgBtn = tgHandle
        ? `<a href="https://t.me/${tgHandle}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Написать в ТГ ↗</a>`
        : "";

      const statusOptions = STATUSES.filter((s) => s !== "Все")
        .map((s) => `<option value="${s}" ${s === o.status ? "selected" : ""}>${s}</option>`)
        .join("");

      return `
      <article class="order-card">
        <div class="order-top">
          <div>
            <span class="font-display" style="font-size:1.1rem;">${o.id}</span>
            <span style="font-size:0.78rem;color:var(--muted);margin-left:8px;">${o.createdAt}</span>
          </div>
          <span class="status-badge ${stClass}">${o.status}</span>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:12px;font-size:0.84rem;">
          <div><strong>Клиент:</strong> ${o.name}</div>
          <div><strong>Контакт:</strong> ${o.contact}</div>
          <div><strong>Доставка:</strong> ${o.delivery}</div>
        </div>
        ${o.comment ? `<div style="font-size:0.8rem;color:var(--muted);">💬 ${o.comment}</div>` : ""}

        <div class="order-items">${itemsHtml}</div>

        <div class="order-bottom">
          <div class="font-display" style="font-size:1.25rem;">Итого: ${formatPrice(o.total)}</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            ${tgBtn}
            <select class="status-select" data-id="${o.id}">${statusOptions}</select>
            <button class="btn btn-outline btn-sm delete-order-btn" data-id="${o.id}" title="Удалить">🗑</button>
          </div>
        </div>
      </article>`;
    })
    .join("");

  list.querySelectorAll(".status-select").forEach((sel) => {
    sel.addEventListener("change", async () => {
      const id = sel.dataset.id;
      const status = sel.value;
      try {
        await fetch(`/api/orders/${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
      } catch (_) {}
      const target = cachedOrders.find((x) => x.id === id);
      if (target) target.status = status;
      renderOrdersUI();
    });
  });

  list.querySelectorAll(".delete-order-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      try {
        await fetch(`/api/orders/${encodeURIComponent(id)}`, { method: "DELETE" });
      } catch (_) {}
      cachedOrders = cachedOrders.filter((x) => x.id !== id);
      renderOrdersUI();
    });
  });
}

function renderChartEditor() {
  const wrap = document.getElementById("chartEditorRows");
  wrap.innerHTML = formSizeChart
    .map(
      (row, idx) => `
      <div class="chart-edit-row">
        <input type="text" placeholder="Размер" value="${row.size || ""}" data-idx="${idx}" data-key="size" />
        <input type="text" placeholder="Грудь" value="${row.chest || ""}" data-idx="${idx}" data-key="chest" />
        <input type="text" placeholder="Длина" value="${row.length || ""}" data-idx="${idx}" data-key="length" />
        <input type="text" placeholder="Рукав" value="${row.sleeve || ""}" data-idx="${idx}" data-key="sleeve" />
        <input type="text" placeholder="Рост" value="${row.height || ""}" data-idx="${idx}" data-key="height" />
        <button type="button" class="btn btn-outline btn-sm del-chart-row" data-idx="${idx}">✕</button>
      </div>`
    )
    .join("");

  wrap.querySelectorAll("input").forEach((inp) => {
    inp.addEventListener("input", () => {
      const idx = Number(inp.dataset.idx);
      formSizeChart[idx][inp.dataset.key] = inp.value;
    });
  });

  wrap.querySelectorAll(".del-chart-row").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.idx);
      formSizeChart.splice(idx, 1);
      renderChartEditor();
    });
  });
}

function renderFormImages() {
  const grid = document.getElementById("prodPreviewGrid");
  grid.innerHTML = formImages
    .map(
      (src, idx) => `
      <div class="preview-thumb-wrap">
        <img src="${src}" alt="Фото" />
        <button type="button" class="preview-thumb-del" data-idx="${idx}">✕</button>
      </div>`
    )
    .join("");

  grid.querySelectorAll(".preview-thumb-del").forEach((btn) => {
    btn.addEventListener("click", () => {
      formImages.splice(Number(btn.dataset.idx), 1);
      renderFormImages();
    });
  });
}

function resetProductForm() {
  editingProductId = null;
  document.getElementById("prodFormTitle").textContent = "Добавить новый товар";
  document.getElementById("saveProdBtn").textContent = "Добавить товар в магазин";
  document.getElementById("cancelEditBtn").style.display = "none";
  document.getElementById("prodTitle").value = "";
  document.getElementById("prodPrice").value = "";
  document.getElementById("prodBadge").value = "NEW";
  document.getElementById("prodSizes").value = "S, M, L, XL";
  document.getElementById("prodDesc").value = "";
  document.getElementById("prodMaterial").value = "";
  document.getElementById("prodImages").value = "";
  formImages = [];
  formSizeChart = [
    { size: "S", chest: "54 см", length: "69 см", sleeve: "22 см", height: "160–170 см" },
    { size: "M", chest: "57 см", length: "72 см", sleeve: "23 см", height: "170–178 см" },
    { size: "L", chest: "60 см", length: "75 см", sleeve: "24 см", height: "178–186 см" },
    { size: "XL", chest: "63 см", length: "78 см", sleeve: "25 см", height: "186–195 см" },
  ];
  renderFormImages();
  renderChartEditor();
}

function loadProductForEdit(pid) {
  const p = cachedProducts.find((x) => x.id === pid);
  if (!p) return;

  editingProductId = p.id;
  document.getElementById("prodFormTitle").textContent = `Редактировать: ${p.title}`;
  document.getElementById("saveProdBtn").textContent = "Сохранить изменения";
  document.getElementById("cancelEditBtn").style.display = "inline-flex";

  document.getElementById("prodTitle").value = p.title || "";
  document.getElementById("prodCategory").value = p.category || "Худи и кофты";
  document.getElementById("prodPrice").value = p.price || 0;
  document.getElementById("prodBadge").value = p.badge || "";
  document.getElementById("prodSizes").value = (p.sizes || []).join(", ");
  document.getElementById("prodDesc").value = p.desc || "";
  document.getElementById("prodMaterial").value = p.material || "";

  formImages = [...(p.gallery && p.gallery.length ? p.gallery : [p.img].filter(Boolean))];
  formSizeChart = (p.sizeChart || []).map((r) => ({ ...r }));
  if (!formSizeChart.length) {
    formSizeChart = (p.sizes || ["M"]).map((s) => ({
      size: s,
      chest: "—",
      length: "—",
      sleeve: "—",
      height: "—",
    }));
  }

  renderFormImages();
  renderChartEditor();
  document.getElementById("prodFormCard").scrollIntoView({ behavior: "smooth" });
}

function renderProductsList() {
  const wrap = document.getElementById("adminProductsList");
  if (!cachedProducts.length) {
    wrap.innerHTML = `<div style="text-align:center;padding:30px;color:var(--muted);">Товаров нет</div>`;
    return;
  }
  wrap.innerHTML = cachedProducts
    .map(
      (p) => `
      <div class="admin-prod-row">
        <img src="${p.img}" alt="${p.title}" />
        <div style="flex:1;min-width:0;">
          <div style="font-weight:800;font-size:0.9rem;">${p.title}</div>
          <div style="font-size:0.78rem;color:var(--muted);">
            ${formatPrice(p.price)} · Размеры: ${(p.sizes || []).join(", ")} · ${(p.gallery || []).length} фото
          </div>
        </div>
        <button class="btn btn-outline btn-sm edit-prod-btn" data-id="${p.id}" title="Редактировать">✏️</button>
        <button class="btn btn-outline btn-sm del-prod-btn" data-id="${p.id}" title="Удалить">🗑</button>
      </div>`
    )
    .join("");

  wrap.querySelectorAll(".edit-prod-btn").forEach((btn) => {
    btn.addEventListener("click", () => loadProductForEdit(btn.dataset.id));
  });

  wrap.querySelectorAll(".del-prod-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      await fetch(`/api/products/${encodeURIComponent(id)}`, { method: "DELETE" });
      await fetchProducts();
      renderProductsList();
    });
  });
}

function renderOrdersUI() {
  renderStats(cachedOrders);
  renderStatusTabs();
  renderOrders(cachedOrders);
}

function switchMode(mode) {
  document.getElementById("ordersSection").style.display = mode === "orders" ? "block" : "none";
  document.getElementById("productsSection").style.display = mode === "products" ? "block" : "none";
  document.getElementById("settingsSection").style.display = mode === "settings" ? "block" : "none";

  document.getElementById("modeOrdersBtn").classList.toggle("active", mode === "orders");
  document.getElementById("modeProductsBtn").classList.toggle("active", mode === "products");
  document.getElementById("modeSettingsBtn").classList.toggle("active", mode === "settings");
}

document.addEventListener("DOMContentLoaded", async () => {
  await fetchOrders();
  await fetchProducts();
  await loadSettings();
  renderOrdersUI();
  renderProductsList();
  renderChartEditor();

  document.getElementById("modeOrdersBtn").addEventListener("click", () => switchMode("orders"));
  document.getElementById("modeProductsBtn").addEventListener("click", () => switchMode("products"));
  document.getElementById("modeSettingsBtn").addEventListener("click", () => switchMode("settings"));
  document.getElementById("cancelEditBtn").addEventListener("click", resetProductForm);

  document.getElementById("addChartRowBtn").addEventListener("click", () => {
    formSizeChart.push({ size: "", chest: "", length: "", sleeve: "", height: "" });
    renderChartEditor();
  });

  document.getElementById("syncChartBtn").addEventListener("click", () => {
    const sizes = document
      .getElementById("prodSizes")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    formSizeChart = sizes.map((s) => {
      const existing = formSizeChart.find((r) => r.size === s);
      return existing || { size: s, chest: "—", length: "—", sleeve: "—", height: "—" };
    });
    renderChartEditor();
  });

  document.getElementById("adminSearch").addEventListener("input", (e) => {
    searchQ = e.target.value.trim().toLowerCase();
    renderOrdersUI();
  });

  document.getElementById("prodImages").addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      const b64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
      formImages.push(b64);
    }
    renderFormImages();
  });

  document.getElementById("saveProdBtn").addEventListener("click", async () => {
    const title = document.getElementById("prodTitle").value.trim();
    const price = Number(document.getElementById("prodPrice").value);
    if (!title || !price) {
      alert("Укажи название и цену товара");
      return;
    }

    const cleanChart = formSizeChart.filter((r) => String(r.size || "").trim() !== "");
    const payload = {
      title,
      category: document.getElementById("prodCategory").value,
      price,
      badge: document.getElementById("prodBadge").value.trim(),
      sizes: document.getElementById("prodSizes").value,
      desc: document.getElementById("prodDesc").value.trim(),
      material: document.getElementById("prodMaterial").value.trim(),
      sizeChart: cleanChart,
      images: formImages,
    };

    const url = editingProductId
      ? `/api/products/${encodeURIComponent(editingProductId)}`
      : "/api/products";
    const method = editingProductId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const wasEdit = Boolean(editingProductId);
      resetProductForm();
      await fetchProducts();
      renderProductsList();
      alert(wasEdit ? "Изменения сохранены!" : "Товар добавлен в магазин!");
    } else {
      alert("Ошибка при сохранении товара");
    }
  });

  document.getElementById("addDemoBtn").addEventListener("click", async () => {
    const demo = {
      id: "VK-" + Math.floor(1000 + Math.random() * 9000),
      createdAt: new Date().toLocaleString("ru-RU"),
      name: "Артём (Тест)",
      contact: "@artem_ekb96",
      delivery: "Самовывоз (Екатеринбург)",
      comment: "Тестовый заказ из админки",
      items: [{ title: "Худи VOKRUG «Ковёр»", size: "L", qty: 1, price: 4990 }],
      total: 4990,
    };
    await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(demo),
    });
    await fetchOrders();
    renderOrdersUI();
    switchMode("orders");
  });

  document.getElementById("saveTgBtn").addEventListener("click", async () => {
    const botToken = document.getElementById("botTokenInput").value.trim();
    const adminChatIds = document.getElementById("adminChatInput").value.trim();
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ botToken, adminChatIds }),
    });
    if (res.ok) {
      document.getElementById("botTokenInput").value = "";
      await loadSettings();
      alert("Настройки сохранены!");
    }
  });

  document.getElementById("testTgBtn").addEventListener("click", async () => {
    const res = await fetch("/api/test-tg", { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      alert("Тестовое сообщение отправлено в Telegram!");
    } else {
      alert("Ошибка: " + (data.error || "Проверь токен и Chat ID"));
    }
  });
});
