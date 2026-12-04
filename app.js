let PRODUCTS = [
  {
    id: "hoodie-kover",
    title: "Худи VOKRUG «Ковёр»",
    category: "Худи и кофты",
    price: 4990,
    badge: "ХИТ",
    badgeType: "red",
    img: "assets/post_3.jpg",
    gallery: ["assets/post_3.jpg", "assets/post_11.jpg", "assets/avatar.jpg"],
    desc: "Плотный футер 460 г/м², оверсайз крой, фирменный принт с геометрическим логотипом ВОКРУГ.",
    material: "80% хлопок, 20% полиэстер · Футер 3-нитка петля, плотность 460 г/м². Не скатывается, держит форму. Стирка 30°C наизнанку.",
    sizes: ["M", "L", "XL"],
    sizeChart: [
      { size: "M", chest: "62 см", length: "70 см", sleeve: "61 см", height: "168–177 см" },
      { size: "L", chest: "65 см", length: "73 см", sleeve: "63 см", height: "176–185 см" },
      { size: "XL", chest: "68 см", length: "76 см", sleeve: "65 см", height: "184–195 см" },
    ],
  },
  {
    id: "tee-smoke",
    title: "Футболка VOKRUG «Нет, мы не курим»",
    category: "Футболки",
    price: 2490,
    badge: "NEW",
    badgeType: "",
    img: "assets/post_1.jpg",
    gallery: ["assets/post_1.jpg", "assets/post_2.jpg", "assets/post_11.jpg"],
    desc: "Белый плотный хлопок 240 г/м², принт на груди и фирменная бирка SG PRO на рукаве.",
    material: "100% премиальный хлопок (кулирная гладь пенье), плотность 240 г/м². Свободный оверсайз крой, усиленная горловина.",
    sizes: ["S", "M", "L", "XL"],
    sizeChart: [
      { size: "S", chest: "54 см", length: "69 см", sleeve: "22 см", height: "160–170 см" },
      { size: "M", chest: "57 см", length: "72 см", sleeve: "23 см", height: "170–178 см" },
      { size: "L", chest: "60 см", length: "75 см", sleeve: "24 см", height: "178–186 см" },
      { size: "XL", chest: "63 см", length: "78 см", sleeve: "25 см", height: "186–195 см" },
    ],
  },
  {
    id: "tee-sg-base",
    title: "Футболка VOKRUG × SG PRO (Чёрная / Белая)",
    category: "Футболки",
    price: 2190,
    badge: "В НАЛИЧИИ",
    badgeType: "",
    img: "assets/post_11.jpg",
    gallery: ["assets/post_11.jpg", "assets/post_2.jpg", "assets/post_1.jpg"],
    desc: "Универсальная базовая модель с вышитым логотипом VOKRUG BRAND EST.2023 и нашивкой SG PRO.",
    material: "100% хлопок, плотность 240 г/м². Жаккардовый лейбл на спине и тканевая бирка SG PRO на рукаве.",
    sizes: ["S", "M", "L", "XL"],
    sizeChart: [
      { size: "S", chest: "54 см", length: "69 см", sleeve: "22 см", height: "160–170 см" },
      { size: "M", chest: "57 см", length: "72 см", sleeve: "23 см", height: "170–178 см" },
      { size: "L", chest: "60 см", length: "75 см", sleeve: "24 см", height: "178–186 см" },
      { size: "XL", chest: "63 см", length: "78 см", sleeve: "25 см", height: "186–195 см" },
    ],
  },
  {
    id: "tee-cassette",
    title: "Футболка VOKRUG «Кассета SG PRO»",
    category: "Футболки",
    price: 2290,
    badge: "ОСТАТОК",
    badgeType: "red",
    img: "assets/post_2.jpg",
    gallery: ["assets/post_2.jpg", "assets/post_11.jpg", "assets/post_1.jpg"],
    desc: "Музыкальный вайб 90-х: крупный принт кассеты SG PRO на спине и патч на рукаве.",
    material: "100% хлопок, плотность 240 г/м². Стойкая шелкография, не трескается после стирок.",
    sizes: ["M", "L", "XL"],
    sizeChart: [
      { size: "M", chest: "57 см", length: "72 см", sleeve: "23 см", height: "170–178 см" },
      { size: "L", chest: "60 см", length: "75 см", sleeve: "24 см", height: "178–186 см" },
      { size: "XL", chest: "63 см", length: "78 см", sleeve: "25 см", height: "186–195 см" },
    ],
  },
  {
    id: "beanie-banditka",
    title: "Шапка VOKRUG «Бандитка» / SG PRO",
    category: "Шапки",
    price: 1590,
    badge: "ПРЕДЗАКАЗ",
    badgeType: "red",
    img: "assets/post_10.jpg",
    gallery: ["assets/post_10.jpg", "assets/post_4.jpg", "assets/post_6.jpg"],
    desc: "Тёплая осенне-зимняя шапка в трёх вариантах: патч SG PRO, вышивка кассеты или лейбл.",
    material: "50% шерсть мериноса, 50% акрил. Двойной отворот, мягкая посадка, не колется и отлично держит тепло на уральском ветру.",
    sizes: ["One Size"],
    sizeChart: [
      { size: "One Size", chest: "Обхват 54–61 см", length: "Высота 21 см", sleeve: "Отворот 7 см", height: "Унисекс" },
    ],
  },
  {
    id: "beanie-cassette",
    title: "Шапка VOKRUG «Кассета Вышивка»",
    category: "Шапки",
    price: 1690,
    badge: "СЕЗОН",
    badgeType: "",
    img: "assets/post_4.jpg",
    gallery: ["assets/post_4.jpg", "assets/post_10.jpg", "assets/post_6.jpg"],
    desc: "Плотная вязка, держит форму и не продувается. Детальная белая вышивка SG PRO.",
    material: "50% шерсть, 50% акрил · Объёмная машинная вышивка нитью повышенной прочности.",
    sizes: ["One Size"],
    sizeChart: [
      { size: "One Size", chest: "Обхват 54–61 см", length: "Высота 21 см", sleeve: "Отворот 7 см", height: "Унисекс" },
    ],
  },
  {
    id: "pillow-ekb",
    title: "Подушка VOKRUG ЕКБ с автографами",
    category: "Аксессуары",
    price: 1890,
    badge: "ЛИМИТ",
    badgeType: "",
    img: "assets/post_12.jpg",
    gallery: ["assets/post_12.jpg", "assets/avatar.jpg"],
    desc: "Коллекционная декоративная подушка с нашивкой и живыми автографами команды из Екб.",
    material: "Чехол: плотный габардин/хлопок + жаккардовая нашивка. Наполнитель: гипоаллергенный холлофайбер.",
    sizes: ["40×40 см"],
    sizeChart: [
      { size: "40×40 см", chest: "Ширина 40 см", length: "Высота 40 см", sleeve: "Толщина 14 см", height: "Лимит серия" },
    ],
  },
];

const REVIEWS = [
  {
    author: "Артём К.",
    city: "Екатеринбург",
    stars: "★★★★★",
    item: "Худи VOKRUG «Ковёр», размер L",
    text: "Забрал самовывозом из подвала — атмосфера пушка. Футер реально тяжёлый и плотный, на 181 см размер L сел идеально оверсайзом.",
  },
  {
    author: "Дмитрий М.",
    city: "Верхняя Пышма",
    stars: "★★★★★",
    item: "Шапка «Бандитка» + футболка",
    text: "Заказал через Яндекс Доставку в Пышму, привезли в тот же день. Вышивка кассеты на шапке очень чёткая, нитки не торчат.",
  },
  {
    author: "Кирилл С.",
    city: "Москва",
    stars: "★★★★★",
    item: "Футболка «Нет, мы не курим», M",
    text: "Брал СДЭКом в Москву. Хлопок плотный, горловина не растягивается после стирок, бирка SG PRO на рукаве — топ деталь.",
  },
  {
    author: "Алина В.",
    city: "Екатеринбург",
    stars: "★★★★★",
    item: "Подушка с автографами + шапка",
    text: "Брала парню в подарок на Новый год — очень доволен! В мини-приложении удобно сразу посмотреть размеры и наличие.",
  },
];

const CATEGORIES = ["Все", "Худи и кофты", "Футболки", "Шапки", "Аксессуары"];

let activeCategory = "Все";
let searchQuery = "";
let selectedSizes = {};
let cart = JSON.parse(localStorage.getItem("vokrug_cart") || "[]");

const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg) {
  tg.ready();
  tg.expand();
}

function saveCart() {
  localStorage.setItem("vokrug_cart", JSON.stringify(cart));
}

function formatPrice(num) {
  return num.toLocaleString("ru-RU") + " ₽";
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.add("hidden"), 2000);
}

function renderTabs() {
  const wrap = document.getElementById("categoryTabs");
  wrap.innerHTML = CATEGORIES.map(
    (cat) =>
      `<button class="tab-btn ${cat === activeCategory ? "active" : ""}" data-cat="${cat}">${cat}</button>`
  ).join("");

  wrap.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      renderTabs();
      renderProducts();
    });
  });
}

function renderProducts() {
  const grid = document.getElementById("productsGrid");
  const filtered = PRODUCTS.filter((p) => {
    const matchCat = activeCategory === "Все" || p.category === activeCategory;
    const matchQ =
      !searchQuery ||
      p.title.toLowerCase().includes(searchQuery) ||
      p.desc.toLowerCase().includes(searchQuery);
    return matchCat && matchQ;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:36px 12px;color:var(--muted);font-weight:700;">Ничего не найдено по запросу</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((p) => {
      const currentSize = selectedSizes[p.id] || p.sizes[0];
      const sizePills = p.sizes
        .map(
          (s) =>
            `<button class="size-pill ${s === currentSize ? "active" : ""}" data-id="${p.id}" data-size="${s}">${s}</button>`
        )
        .join("");

      return `
      <article class="product-card">
        <div class="product-img-wrap product-clickable" data-open="${p.id}">
          <img src="${p.img}" alt="${p.title}" loading="lazy" />
          ${p.badge ? `<span class="product-badge ${p.badgeType}">${p.badge}</span>` : ""}
        </div>
        <div class="product-body">
          <div class="product-cat">${p.category} · ${p.gallery.length} фото</div>
          <h3 class="product-title product-clickable" data-open="${p.id}">${p.title}</h3>
          <p class="product-desc">${p.desc}</p>
          <div class="sizes-row">${sizePills}</div>
          <div class="product-footer">
            <span class="product-price">${formatPrice(p.price)}</span>
            <button class="btn btn-dark btn-sm add-cart-btn" data-id="${p.id}">В корзину</button>
          </div>
        </div>
      </article>`;
    })
    .join("");

  grid.querySelectorAll(".product-clickable").forEach((el) => {
    el.addEventListener("click", () => openProductModal(el.dataset.open));
  });

  grid.querySelectorAll(".size-pill").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      selectedSizes[btn.dataset.id] = btn.dataset.size;
      renderProducts();
    });
  });

  grid.querySelectorAll(".add-cart-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      addToCart(btn.dataset.id);
    });
  });
}

function openProductModal(productId) {
  const p = PRODUCTS.find((item) => item.id === productId);
  if (!p) return;

  const modal = document.getElementById("productModal");
  document.getElementById("pmTitle").textContent = p.title;
  const body = document.getElementById("productModalBody");

  const currentSize = selectedSizes[p.id] || p.sizes[0];
  let activeImg = p.gallery[0];
  let showSizeChart = false;

  function renderModalContent() {
    const thumbsHtml = p.gallery
      .map(
        (imgUrl) =>
          `<img src="${imgUrl}" class="pm-thumb ${imgUrl === activeImg ? "active" : ""}" data-src="${imgUrl}" alt="Ракурс" />`
      )
      .join("");

    const sizePills = p.sizes
      .map(
        (s) =>
          `<button class="size-pill ${s === (selectedSizes[p.id] || p.sizes[0]) ? "active" : ""}" data-size="${s}">${s}</button>`
      )
      .join("");

    const curS = selectedSizes[p.id] || p.sizes[0];
    const chartRows = p.sizeChart
      .map(
        (row) => `
        <tr class="${row.size === curS ? "active-row" : ""}">
          <td>${row.size}</td>
          <td>${row.chest}</td>
          <td>${row.length}</td>
          <td>${row.sleeve}</td>
          <td>${row.height}</td>
        </tr>`
      )
      .join("");

    body.innerHTML = `
      <div class="pm-gallery">
        <img src="${activeImg}" class="pm-main-img" alt="${p.title}" />
        <div class="pm-thumbs">${thumbsHtml}</div>
      </div>

      <div class="pm-specs-box">
        <div><strong>Описание:</strong> ${p.desc}</div>
        <div><strong>Материал и уход:</strong> ${p.material}</div>
      </div>

      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
          <span style="font-size:0.82rem;font-weight:800;">Выбери размер:</span>
          <button type="button" class="btn btn-outline btn-sm" id="toggleSizeChartBtn">
            ${showSizeChart ? "Скрыть сетку ▲" : "📏 Размерная сетка ▼"}
          </button>
        </div>
        <div class="sizes-row">${sizePills}</div>
      </div>

      ${
        showSizeChart
          ? `<div class="size-chart-wrap">
              <div class="size-chart-title">
                <span>📏 Замеры изделия</span>
                <span>Выбран: ${curS}</span>
              </div>
              <table class="size-chart-table">
                <thead>
                  <tr>
                    <th>Размер</th>
                    <th>Грудь</th>
                    <th>Длина</th>
                    <th>Рукав</th>
                    <th>Рост</th>
                  </tr>
                </thead>
                <tbody>${chartRows}</tbody>
              </table>
            </div>`
          : ""
      }
    `;

    document.getElementById("productModalFooter").innerHTML = `
      <span class="font-display" style="font-size:1.45rem;">${formatPrice(p.price)}</span>
      <button class="btn btn-red" id="pmAddCartBtn" style="flex:1;">В корзину (${curS})</button>
    `;

    document.getElementById("toggleSizeChartBtn").addEventListener("click", () => {
      showSizeChart = !showSizeChart;
      renderModalContent();
      if (showSizeChart) {
        const modalBody = document.getElementById("productModalBody");
        setTimeout(() => { modalBody.scrollTop = modalBody.scrollHeight; }, 30);
      }
    });

    body.querySelectorAll(".pm-thumb").forEach((thumb) => {
      thumb.addEventListener("click", () => {
        activeImg = thumb.dataset.src;
        renderModalContent();
      });
    });

    body.querySelectorAll(".size-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        selectedSizes[p.id] = pill.dataset.size;
        renderModalContent();
        renderProducts();
      });
    });

    document.getElementById("pmAddCartBtn").addEventListener("click", () => {
      addToCart(p.id);
      closeProductModal();
    });
  }

  renderModalContent();
  modal.classList.remove("hidden");
}

function closeProductModal() {
  document.getElementById("productModal").classList.add("hidden");
}

function renderReviews() {
  const grid = document.getElementById("reviewsGrid");
  grid.innerHTML = REVIEWS.map(
    (r) => `
    <article class="review-card">
      <div class="review-top">
        <strong>${r.author} · <span style="color:var(--muted);font-weight:600;">${r.city}</span></strong>
        <span class="review-stars">${r.stars}</span>
      </div>
      <p class="review-text">${r.text}</p>
      <div class="review-meta">Товар: ${r.item}</div>
    </article>`
  ).join("");
}

function addToCart(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;
  const size = selectedSizes[productId] || product.sizes[0];

  const existing = cart.find((item) => item.id === productId && item.size === size);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      img: product.img,
      size,
      qty: 1,
    });
  }
  saveCart();
  updateCartUI();
  showToast(`Добавлено: ${product.title} (${size})`);
}

function updateCartUI() {
  const totalCount = cart.reduce((acc, i) => acc + i.qty, 0);
  const totalSum = cart.reduce((acc, i) => acc + i.price * i.qty, 0);

  document.getElementById("cartCountBadge").textContent = totalCount;
  const bar = document.getElementById("floatingCartBar");
  if (totalCount > 0) {
    bar.classList.remove("hidden");
    document.getElementById("floatingCartText").textContent = `Корзина (${totalCount} шт.)`;
    document.getElementById("floatingCartSum").textContent = formatPrice(totalSum);
  } else {
    bar.classList.add("hidden");
  }
}

function openCartModal() {
  const modal = document.getElementById("cartModal");
  modal.classList.remove("hidden");
  renderCartModal();
}

function closeCartModal() {
  document.getElementById("cartModal").classList.add("hidden");
}

function renderCartModal() {
  const body = document.getElementById("cartModalBody");
  const summary = document.getElementById("cartModalSummary");

  if (!cart.length) {
    body.innerHTML = `<div style="text-align:center;padding:30px 10px;color:var(--muted);">
      <div style="font-size:2rem;margin-bottom:8px;">🛒</div>
      <div style="font-weight:700;">Корзина пока пуста</div>
      <div style="font-size:0.84rem;margin-top:4px;">Выбери вещи из наличия и нажми «В корзину»</div>
    </div>`;
    summary.style.display = "none";
    return;
  }

  summary.style.display = "flex";
  const totalSum = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
  document.getElementById("modalTotalSum").textContent = formatPrice(totalSum);

  const itemsHtml = cart
    .map(
      (item, idx) => `
      <div class="cart-item">
        <img src="${item.img}" alt="${item.title}" />
        <div class="cart-item-info">
          <div class="cart-item-title">${item.title}</div>
          <div class="cart-item-meta">Размер: <strong>${item.size}</strong> · ${formatPrice(item.price)}</div>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" data-idx="${idx}" data-delta="-1">−</button>
          <span style="font-weight:800;min-width:18px;text-align:center;">${item.qty}</span>
          <button class="qty-btn" data-idx="${idx}" data-delta="1">+</button>
        </div>
      </div>`
    )
    .join("");

  const tgUser = tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user : null;
  const defaultName = tgUser ? [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ") : "";
  const defaultContact = tgUser && tgUser.username ? `@${tgUser.username}` : "";

  body.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:8px;">${itemsHtml}</div>
    <div class="form-group">
      <label>Способ получения</label>
      <select id="deliveryMethod">
        <option value="Самовывоз (Екатеринбург)">Самовывоз в Екатеринбурге (подвал VOKRUG)</option>
        <option value="Яндекс Доставка (Екб)">Яндекс Доставка по Екатеринбургу</option>
        <option value="Отправка по РФ (СДЭК / Почта)">Отправка по РФ (СДЭК / Почта)</option>
      </select>
    </div>
    <div class="form-group">
      <label>Имя</label>
      <input type="text" id="customerName" placeholder="Как к тебе обращаться" value="${defaultName}" />
    </div>
    <div class="form-group">
      <label>Telegram или телефон</label>
      <input type="text" id="customerContact" placeholder="@username или +7..." value="${defaultContact}" />
    </div>
    <div class="form-group">
      <label>Комментарий / адрес доставки (если нужна)</label>
      <textarea id="orderComment" rows="2" placeholder="Например: метро Геологическая или СДЭК в Москву"></textarea>
    </div>
  `;

  body.querySelectorAll(".qty-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.idx);
      const delta = Number(btn.dataset.delta);
      cart[idx].qty += delta;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
      saveCart();
      updateCartUI();
      renderCartModal();
    });
  });
}

function submitOrder() {
  if (!cart.length) return;
  const name = (document.getElementById("customerName")?.value || "").trim() || "Покупатель";
  const contact = (document.getElementById("customerContact")?.value || "").trim();
  const delivery = document.getElementById("deliveryMethod")?.value || "Самовывоз (Екатеринбург)";
  const comment = (document.getElementById("orderComment")?.value || "").trim();

  if (!contact) {
    showToast("Укажи @username или телефон для связи");
    document.getElementById("customerContact")?.focus();
    return;
  }

  const totalSum = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
  const orderId = "VK-" + Math.floor(1000 + Math.random() * 9000);
  const tgUser = tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user : {};

  const orderPayload = {
    id: orderId,
    createdAt: new Date().toLocaleString("ru-RU"),
    name,
    contact,
    delivery,
    comment,
    items: cart.map((i) => ({ title: i.title, size: i.size, qty: i.qty, price: i.price })),
    total: totalSum,
    tgUser,
    status: "Новый",
  };

  // Save to localStorage as fallback
  const existingOrders = JSON.parse(localStorage.getItem("vokrug_orders") || "[]");
  existingOrders.unshift(orderPayload);
  localStorage.setItem("vokrug_orders", JSON.stringify(existingOrders));

  // Send to backend API so admins get Telegram notification with inline contact buttons
  fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(orderPayload),
  }).catch(() => {});

  const lines = cart.map(
    (i, n) => `${n + 1}. ${i.title} (${i.size}) × ${i.qty} = ${formatPrice(i.price * i.qty)}`
  );

  const orderText =
    `🔥 Заказ ${orderId} · VOKRUG\n\n` +
    lines.join("\n") +
    `\n\nИтого: ${formatPrice(totalSum)}` +
    `\nДоставка: ${delivery}` +
    `\nИмя: ${name}` +
    `\nКонтакт: ${contact}` +
    (comment ? `\nКомментарий: ${comment}` : "");

  if (tg && typeof tg.sendData === "function") {
    try {
      tg.sendData(JSON.stringify({ id: orderId, items: cart, total: totalSum, delivery, name, contact, comment }));
    } catch (_) {}
  }

  const tgLink = `https://t.me/vokrug_brand?text=${encodeURIComponent(orderText)}`;
  const body = document.getElementById("cartModalBody");
  const summary = document.getElementById("cartModalSummary");
  summary.style.display = "none";

  body.innerHTML = `
    <div class="success-box">
      <div style="font-size:2.4rem;">✅</div>
      <h3 class="font-display" style="font-size:1.35rem;">Заказ ${orderId} оформлен!</h3>
      <p style="font-size:0.86rem;color:var(--muted);max-width:360px;">
        Заказ сохранён в системе. Нажми кнопку ниже, чтобы сразу отправить его менеджеру <strong>@vokrug_brand</strong> в Telegram.
      </p>
      <a href="${tgLink}" target="_blank" rel="noopener noreferrer" class="btn btn-red" style="width:100%;">
        Отправить заказ в @vokrug_brand ↗
      </a>
      <button class="btn btn-outline" id="clearAfterOrderBtn" style="width:100%;">Вернуться в каталог</button>
    </div>
  `;

  cart = [];
  saveCart();
  updateCartUI();

  document.getElementById("clearAfterOrderBtn").addEventListener("click", closeCartModal);
}

// Init
async function loadLiveProducts() {
  try {
    const res = await fetch("/api/products");
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.products) && data.products.length) {
        PRODUCTS = data.products;
        renderProducts();
      }
    }
  } catch (_) {}
}

document.addEventListener("DOMContentLoaded", () => {
  renderTabs();
  renderProducts();
  renderReviews();
  updateCartUI();
  loadLiveProducts();

  document.getElementById("searchInput").addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderProducts();
  });

  document.getElementById("openCartBtn").addEventListener("click", openCartModal);
  document.getElementById("floatingCartBar").addEventListener("click", openCartModal);
  document.getElementById("closeCartBtn").addEventListener("click", closeCartModal);
  document.getElementById("cartModal").addEventListener("click", (e) => {
    if (e.target.id === "cartModal") closeCartModal();
  });

  document.getElementById("closeProductBtn").addEventListener("click", closeProductModal);
  document.getElementById("productModal").addEventListener("click", (e) => {
    if (e.target.id === "productModal") closeProductModal();
  });

  document.getElementById("submitOrderBtn").addEventListener("click", submitOrder);
});
