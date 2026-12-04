const STATUSES = ["Все", "Новый", "В работе", "Отправлен", "Выполнен", "Отменён"];

let activeStatus = "Все";
let searchQ = "";
let cachedOrders = [];
let cachedProducts = [];
let uploadedImagesB64 = [];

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
          <div style="font-size:0.78rem;color:var(--muted);">${p.category} · ${formatPrice(p.price)} · ${(p.gallery || []).length} фото</div>
        </div>
        <button class="btn btn-outline btn-sm del-prod-btn" data-id="${p.id}">🗑</button>
      </div>`
    )
    .join("");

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

  document.getElementById("modeOrdersBtn").addEventListener("click", () => switchMode("orders"));
  document.getElementById("modeProductsBtn").addEventListener("click", () => switchMode("products"));
  document.getElementById("modeSettingsBtn").addEventListener("click", () => switchMode("settings"));

  document.getElementById("adminSearch").addEventListener("input", (e) => {
    searchQ = e.target.value.trim().toLowerCase();
    renderOrdersUI();
  });

  // Handle multi-photo upload preview & base64 conversion
  document.getElementById("prodImages").addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []);
    uploadedImagesB64 = [];
    const grid = document.getElementById("prodPreviewGrid");
    grid.innerHTML = "";

    for (const file of files) {
      const b64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
      uploadedImagesB64.push(b64);
      const img = document.createElement("img");
      img.src = b64;
      grid.appendChild(img);
    }
  });

  document.getElementById("saveProdBtn").addEventListener("click", async () => {
    const title = document.getElementById("prodTitle").value.trim();
    const price = Number(document.getElementById("prodPrice").value);
    if (!title || !price) {
      alert("Укажи название и цену товара");
      return;
    }

    const payload = {
      title,
      category: document.getElementById("prodCategory").value,
      price,
      badge: document.getElementById("prodBadge").value.trim(),
      sizes: document.getElementById("prodSizes").value,
      desc: document.getElementById("prodDesc").value.trim(),
      material: document.getElementById("prodMaterial").value.trim(),
      images: uploadedImagesB64,
    };

    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      document.getElementById("prodTitle").value = "";
      document.getElementById("prodPrice").value = "";
      document.getElementById("prodDesc").value = "";
      document.getElementById("prodMaterial").value = "";
      document.getElementById("prodImages").value = "";
      document.getElementById("prodPreviewGrid").innerHTML = "";
      uploadedImagesB64 = [];
      await fetchProducts();
      renderProductsList();
      alert("Товар добавлен в магазин!");
    } else {
      alert("Ошибка при добавлении товара");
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
