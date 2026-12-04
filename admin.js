const STATUSES = ["Все", "Новый", "В работе", "Отправлен", "Выполнен", "Отменён"];

let activeStatus = "Все";
let searchQ = "";
let cachedOrders = [];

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

async function loadSettings() {
  try {
    const res = await fetch("/api/settings");
    if (!res.ok) return;
    const s = await res.json();
    const badge = document.getElementById("tgStatusBadge");
    if (s.hasToken && s.adminChatIds) {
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
  return num.toLocaleString("ru-RU") + " ₽";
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
      <div class="stat-label">В работе / Доставке</div>
      <div class="stat-val" style="color:#c2410c;">${workCount}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Сумма активных</div>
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
      renderUI();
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
    list.innerHTML = `<div style="text-align:center;padding:40px 12px;color:var(--muted);font-weight:700;">Заказов пока нет — оформи заказ в магазине или нажми «+ Тест-заказ»</div>`;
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
            <span class="font-display" style="font-size:1.15rem;">${o.id}</span>
            <span style="font-size:0.8rem;color:var(--muted);margin-left:8px;">${o.createdAt}</span>
          </div>
          <span class="status-badge ${stClass}">${o.status}</span>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:14px;font-size:0.86rem;">
          <div><strong>Клиент:</strong> ${o.name}</div>
          <div><strong>Контакт:</strong> ${o.contact}</div>
          <div><strong>Доставка:</strong> ${o.delivery}</div>
        </div>
        ${o.comment ? `<div style="font-size:0.82rem;color:var(--muted);">💬 ${o.comment}</div>` : ""}

        <div class="order-items">${itemsHtml}</div>

        <div class="order-bottom">
          <div class="font-display" style="font-size:1.3rem;">Итого: ${formatPrice(o.total)}</div>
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
      renderUI();
    });
  });

  list.querySelectorAll(".delete-order-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      try {
        await fetch(`/api/orders/${encodeURIComponent(id)}`, { method: "DELETE" });
      } catch (_) {}
      cachedOrders = cachedOrders.filter((x) => x.id !== id);
      renderUI();
    });
  });
}

function renderUI() {
  renderStats(cachedOrders);
  renderStatusTabs();
  renderOrders(cachedOrders);
}

document.addEventListener("DOMContentLoaded", async () => {
  await fetchOrders();
  await loadSettings();
  renderUI();

  document.getElementById("adminSearch").addEventListener("input", (e) => {
    searchQ = e.target.value.trim().toLowerCase();
    renderUI();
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
    try {
      await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(demo),
      });
    } catch (_) {}
    await fetchOrders();
    renderUI();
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
