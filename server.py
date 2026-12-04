import base64
import html
import http.server
import json
import os
import re
import socketserver
import threading
import time
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "data" / "db.json"
UPLOADS_DIR = BASE_DIR / "assets" / "uploads"
PORT = int(os.environ.get("PORT", 8080))
APP_URL = (
    os.environ.get("RENDER_EXTERNAL_URL")
    or os.environ.get("APP_URL")
    or "https://vokrug-miniapp.onrender.com"
).rstrip("/")

DEFAULT_BOT_TOKEN = "9019113307:AAHQWsqsYC15C1-4oUL7lbbvjiFPHQGeO44"
ALWAYS_ADMIN_ID = "1788563985"
DB_LOCK = threading.Lock()

INITIAL_PRODUCTS = [
    {
        "id": "hoodie-kover",
        "title": "Худи VOKRUG «Ковёр»",
        "category": "Худи и кофты",
        "price": 4990,
        "badge": "ХИТ",
        "badgeType": "red",
        "img": "assets/post_3.jpg",
        "gallery": ["assets/post_3.jpg", "assets/post_11.jpg", "assets/avatar.jpg"],
        "desc": "Плотный футер 460 г/м², оверсайз крой, фирменный принт с геометрическим логотипом ВОКРУГ.",
        "material": "80% хлопок, 20% полиэстер · Футер 3-нитка петля, плотность 460 г/м². Не скатывается, держит форму. Стирка 30°C наизнанку.",
        "sizes": ["M", "L", "XL"],
        "sizeChart": [
            {"size": "M", "chest": "62 см", "length": "70 см", "sleeve": "61 см", "height": "168–177 см"},
            {"size": "L", "chest": "65 см", "length": "73 см", "sleeve": "63 см", "height": "176–185 см"},
            {"size": "XL", "chest": "68 см", "length": "76 см", "sleeve": "65 см", "height": "184–195 см"},
        ],
    },
    {
        "id": "tee-smoke",
        "title": "Футболка VOKRUG «Нет, мы не курим»",
        "category": "Футболки",
        "price": 2490,
        "badge": "NEW",
        "badgeType": "",
        "img": "assets/post_1.jpg",
        "gallery": ["assets/post_1.jpg", "assets/post_2.jpg", "assets/post_11.jpg"],
        "desc": "Белый плотный хлопок 240 г/м², принт на груди и фирменная бирка SG PRO на рукаве.",
        "material": "100% премиальный хлопок (кулирная гладь пенье), плотность 240 г/м². Свободный оверсайз крой, усиленная горловина.",
        "sizes": ["S", "M", "L", "XL"],
        "sizeChart": [
            {"size": "S", "chest": "54 см", "length": "69 см", "sleeve": "22 см", "height": "160–170 см"},
            {"size": "M", "chest": "57 см", "length": "72 см", "sleeve": "23 см", "height": "170–178 см"},
            {"size": "L", "chest": "60 см", "length": "75 см", "sleeve": "24 см", "height": "178–186 см"},
            {"size": "XL", "chest": "63 см", "length": "78 см", "sleeve": "25 см", "height": "186–195 см"},
        ],
    },
    {
        "id": "tee-sg-base",
        "title": "Футболка VOKRUG × SG PRO (Чёрная / Белая)",
        "category": "Футболки",
        "price": 2190,
        "badge": "В НАЛИЧИИ",
        "badgeType": "",
        "img": "assets/post_11.jpg",
        "gallery": ["assets/post_11.jpg", "assets/post_2.jpg", "assets/post_1.jpg"],
        "desc": "Универсальная базовая модель с вышитым логотипом VOKRUG BRAND EST.2023 и нашивкой SG PRO.",
        "material": "100% хлопок, плотность 240 г/м². Жаккардовый лейбл на спине и тканевая бирка SG PRO на рукаве.",
        "sizes": ["S", "M", "L", "XL"],
        "sizeChart": [
            {"size": "S", "chest": "54 см", "length": "69 см", "sleeve": "22 см", "height": "160–170 см"},
            {"size": "M", "chest": "57 см", "length": "72 см", "sleeve": "23 см", "height": "170–178 см"},
            {"size": "L", "chest": "60 см", "length": "75 см", "sleeve": "24 см", "height": "178–186 см"},
            {"size": "XL", "chest": "63 см", "length": "78 см", "sleeve": "25 см", "height": "186–195 см"},
        ],
    },
    {
        "id": "tee-cassette",
        "title": "Футболка VOKRUG «Кассета SG PRO»",
        "category": "Футболки",
        "price": 2290,
        "badge": "ОСТАТОК",
        "badgeType": "red",
        "img": "assets/post_2.jpg",
        "gallery": ["assets/post_2.jpg", "assets/post_11.jpg", "assets/post_1.jpg"],
        "desc": "Музыкальный вайб 90-х: крупный принт кассеты SG PRO на спине и патч на рукаве.",
        "material": "100% хлопок, плотность 240 г/м². Стойкая шелкография, не трескается после стирок.",
        "sizes": ["M", "L", "XL"],
        "sizeChart": [
            {"size": "M", "chest": "57 см", "length": "72 см", "sleeve": "23 см", "height": "170–178 см"},
            {"size": "L", "chest": "60 см", "length": "75 см", "sleeve": "24 см", "height": "178–186 см"},
            {"size": "XL", "chest": "63 см", "length": "78 см", "sleeve": "25 см", "height": "186–195 см"},
        ],
    },
    {
        "id": "beanie-banditka",
        "title": "Шапка VOKRUG «Бандитка» / SG PRO",
        "category": "Шапки",
        "price": 1590,
        "badge": "ПРЕДЗАКАЗ",
        "badgeType": "red",
        "img": "assets/post_10.jpg",
        "gallery": ["assets/post_10.jpg", "assets/post_4.jpg", "assets/post_6.jpg"],
        "desc": "Тёплая осенне-зимняя шапка в трёх вариантах: патч SG PRO, вышивка кассеты или лейбл.",
        "material": "50% шерсть мериноса, 50% акрил. Двойной отворот, мягкая посадка, не колется и отлично держит тепло на уральском ветру.",
        "sizes": ["One Size"],
        "sizeChart": [
            {"size": "One Size", "chest": "Обхват 54–61 см", "length": "Высота 21 см", "sleeve": "Отворот 7 см", "height": "Унисекс"},
        ],
    },
    {
        "id": "beanie-cassette",
        "title": "Шапка VOKRUG «Кассета Вышивка»",
        "category": "Шапки",
        "price": 1690,
        "badge": "СЕЗОН",
        "badgeType": "",
        "img": "assets/post_4.jpg",
        "gallery": ["assets/post_4.jpg", "assets/post_10.jpg", "assets/post_6.jpg"],
        "desc": "Плотная вязка, держит форму и не продувается. Детальная белая вышивка SG PRO.",
        "material": "50% шерсть, 50% акрил · Объёмная машинная вышивка нитью повышенной прочности.",
        "sizes": ["One Size"],
        "sizeChart": [
            {"size": "One Size", "chest": "Обхват 54–61 см", "length": "Высота 21 см", "sleeve": "Отворот 7 см", "height": "Унисекс"},
        ],
    },
    {
        "id": "pillow-ekb",
        "title": "Подушка VOKRUG ЕКБ с автографами",
        "category": "Аксессуары",
        "price": 1890,
        "badge": "ЛИМИТ",
        "badgeType": "",
        "img": "assets/post_12.jpg",
        "gallery": ["assets/post_12.jpg", "assets/avatar.jpg"],
        "desc": "Коллекционная декоративная подушка с нашивкой и живыми автографами команды из Екб.",
        "material": "Чехол: плотный габардин/хлопок + жаккардовая нашивка. Наполнитель: гипоаллергенный холлофайбер.",
        "sizes": ["40×40 см"],
        "sizeChart": [
            {"size": "40×40 см", "chest": "Ширина 40 см", "length": "Высота 40 см", "sleeve": "Толщина 14 см", "height": "Лимит серия"},
        ],
    },
]


def default_db():
    return {
        "settings": {
            "botToken": os.environ.get("BOT_TOKEN", DEFAULT_BOT_TOKEN),
            "adminChatIds": os.environ.get("ADMIN_CHAT_ID", ALWAYS_ADMIN_ID),
        },
        "orders": [],
        "products": INITIAL_PRODUCTS,
    }


def read_db():
    with DB_LOCK:
        if not DB_PATH.exists():
            DB_PATH.parent.mkdir(parents=True, exist_ok=True)
            data = default_db()
            DB_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
            return data
        try:
            data = json.loads(DB_PATH.read_text(encoding="utf-8"))
        except Exception:
            data = default_db()
        settings = data.setdefault("settings", {})
        if not settings.get("botToken"):
            settings["botToken"] = os.environ.get("BOT_TOKEN", DEFAULT_BOT_TOKEN)
        if not settings.get("adminChatIds") and os.environ.get("ADMIN_CHAT_ID"):
            settings["adminChatIds"] = os.environ.get("ADMIN_CHAT_ID", "")
        data.setdefault("orders", [])
        if "products" not in data or not data["products"]:
            data["products"] = INITIAL_PRODUCTS
        return data


def write_db(data):
    with DB_LOCK:
        DB_PATH.parent.mkdir(parents=True, exist_ok=True)
        DB_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def parse_chat_ids(raw):
    parts = [p.strip() for p in re.split(r"[,;\s]+", str(raw or "")) if p.strip()]
    seen = [ALWAYS_ADMIN_ID]
    for p in parts:
        if p not in seen:
            seen.append(p)
    return seen


def tg_api_call(token, method, payload=None, timeout=12):
    url = f"https://api.telegram.org/bot{token}/{method}"
    body = json.dumps(payload or {}, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def format_price(num):
    return f"{int(num):,} ₽".replace(",", " ")


def build_order_message(order):
    esc = html.escape
    items = order.get("items") or []
    lines = []
    for idx, it in enumerate(items, 1):
        sub = format_price(int(it.get("price", 0)) * int(it.get("qty", 1)))
        lines.append(
            f"{idx}. <b>{esc(str(it.get('title', '')))}</b>\n"
            f"   Размер: <b>{esc(str(it.get('size', '')))}</b> · {int(it.get('qty', 1))} шт. · {sub}"
        )

    text = (
        f"🔥 <b>Новый заказ {esc(str(order.get('id', '')))} — ВОКРУГ</b>\n"
        f"🕒 {esc(str(order.get('createdAt', '')))}\n\n"
        + "\n".join(lines)
        + f"\n\n💰 <b>Итого:</b> {format_price(order.get('total', 0))}\n"
        f"🚚 <b>Получение:</b> {esc(str(order.get('delivery', '')))}\n"
        f"👤 <b>Клиент:</b> {esc(str(order.get('name', '')))}\n"
        f"📞 <b>Контакт:</b> <code>{esc(str(order.get('contact', '')))}</code>\n"
    )
    if order.get("comment"):
        text += f"💬 <b>Комментарий:</b> {esc(str(order.get('comment', '')))}\n"
    text += f"📌 <b>Статус:</b> {esc(str(order.get('status', 'Новый')))}"

    keyboard = []
    contact_row = []
    contact = str(order.get("contact", "")).strip()
    tg_user = order.get("tgUser") or {}
    tg_username = (tg_user.get("username") or "").lstrip("@")
    if not tg_username and contact.startswith("@"):
        tg_username = contact[1:].strip()

    if tg_username:
        contact_row.append({"text": f"💬 Написать @{tg_username}", "url": f"https://t.me/{tg_username}"})
    elif tg_user.get("id"):
        contact_row.append({"text": "💬 Профиль клиента в ТГ", "url": f"tg://user?id={tg_user['id']}"})

    contact_row.append({"text": "⚙️ Управление в боте", "web_app": {"url": f"{APP_URL}/admin.html"}})
    keyboard.append(contact_row)

    oid = order.get("id", "")
    keyboard.append([
        {"text": "🟡 В работу", "callback_data": f"st|{oid}|В работе"},
        {"text": "📦 Отправлен", "callback_data": f"st|{oid}|Отправлен"},
        {"text": "✅ Выполнен", "callback_data": f"st|{oid}|Выполнен"},
    ])
    return text, {"inline_keyboard": keyboard}


def notify_admins_new_order(order):
    db = read_db()
    settings = db.get("settings", {})
    token = (settings.get("botToken") or "").strip()
    chat_ids = parse_chat_ids(settings.get("adminChatIds", ""))
    if not token or not chat_ids:
        return False

    text, reply_markup = build_order_message(order)
    sent = False
    for cid in chat_ids:
        try:
            tg_api_call(token, "sendMessage", {
                "chat_id": cid,
                "text": text,
                "parse_mode": "HTML",
                "reply_markup": reply_markup,
                "disable_web_page_preview": True,
            })
            sent = True
        except Exception as e:
            print(f"[TG notify error for {cid}]: {e}")
    return sent


def save_uploaded_images(images_b64):
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    saved_paths = []
    for idx, data_url in enumerate(images_b64):
        if not isinstance(data_url, str):
            continue
        if data_url.startswith("assets/"):
            saved_paths.append(data_url)
            continue
        m = re.match(r"^data:image/(\w+);base64,(.+)$", data_url, re.S)
        if not m:
            continue
        ext = m.group(1).lower()
        if ext == "jpeg":
            ext = "jpg"
        if ext not in ("jpg", "png", "webp", "gif"):
            ext = "jpg"
        raw = base64.b64decode(m.group(2))
        fname = f"prod_{int(time.time() * 1000)}_{idx}.{ext}"
        (UPLOADS_DIR / fname).write_bytes(raw)
        saved_paths.append(f"assets/uploads/{fname}")
    return saved_paths


def bot_polling_loop():
    """Long-poll Telegram updates for /start, /admin, /orders, /myid, and inline status buttons."""
    offset = 0
    while True:
        try:
            db = read_db()
            token = (db.get("settings", {}).get("botToken") or "").strip()
            if not token:
                time.sleep(5)
                continue

            res = tg_api_call(token, "getUpdates", {"offset": offset, "timeout": 20}, timeout=28)
            for upd in res.get("result", []):
                offset = upd["update_id"] + 1

                msg = upd.get("message")
                if msg and msg.get("text"):
                    chat_id = str(msg["chat"]["id"])
                    txt = msg["text"].strip()
                    admin_ids = parse_chat_ids(db.get("settings", {}).get("adminChatIds", ""))
                    is_admin = chat_id in admin_ids

                    if txt.startswith("/start") or txt.startswith("/admin"):
                        buttons = [
                            [{"text": "🛍 Открыть магазин ВОКРУГ", "web_app": {"url": APP_URL}}],
                            [{"text": "🌐 Открыть на весь экран (для ПК)", "url": APP_URL}],
                        ]
                        if is_admin:
                            buttons.append([
                                {"text": "⚙️ Панель управления (Заказы и Товары)", "web_app": {"url": f"{APP_URL}/admin.html"}}
                            ])
                        tg_api_call(token, "sendMessage", {
                            "chat_id": chat_id,
                            "text": (
                                "👋 <b>ВОКРУГ · VOKRUG BRAND</b>\n\n"
                                "Уличная одежда из Екатеринбурга.\n"
                                "Нажми кнопку ниже, чтобы открыть каталог, выбрать размер и оформить заказ:"
                            ),
                            "parse_mode": "HTML",
                            "reply_markup": {"inline_keyboard": buttons},
                        })
                    elif txt.startswith("/orders") and is_admin:
                        orders = db.get("orders", [])[:5]
                        if not orders:
                            tg_api_call(token, "sendMessage", {
                                "chat_id": chat_id,
                                "text": "Заказов пока нет.",
                            })
                        else:
                            for o in orders:
                                o_text, o_markup = build_order_message(o)
                                tg_api_call(token, "sendMessage", {
                                    "chat_id": chat_id,
                                    "text": o_text,
                                    "parse_mode": "HTML",
                                    "reply_markup": o_markup,
                                    "disable_web_page_preview": True,
                                })
                    elif txt.startswith("/myid"):
                        tg_api_call(token, "sendMessage", {
                            "chat_id": chat_id,
                            "text": f"Твой Chat ID: <code>{chat_id}</code>",
                            "parse_mode": "HTML",
                        })

                cb = upd.get("callback_query")
                if cb:
                    data_str = cb.get("data", "")
                    if data_str.startswith("st|"):
                        parts = data_str.split("|", 2)
                        if len(parts) == 3:
                            _, oid, new_status = parts
                            cur_db = read_db()
                            target = next((o for o in cur_db["orders"] if o.get("id") == oid), None)
                            if target:
                                target["status"] = new_status
                                write_db(cur_db)
                                new_text, new_markup = build_order_message(target)
                                try:
                                    tg_api_call(token, "editMessageText", {
                                        "chat_id": cb["message"]["chat"]["id"],
                                        "message_id": cb["message"]["message_id"],
                                        "text": new_text,
                                        "parse_mode": "HTML",
                                        "reply_markup": new_markup,
                                        "disable_web_page_preview": True,
                                    })
                                except Exception:
                                    pass
                            try:
                                tg_api_call(token, "answerCallbackQuery", {
                                    "callback_query_id": cb["id"],
                                    "text": f"Статус обновлён: {new_status}",
                                })
                            except Exception:
                                pass
        except Exception:
            time.sleep(5)


class AppHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def send_json(self, status_code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/health":
            return self.send_json(200, {"status": "ok", "service": "vokrug-miniapp"})

        if path == "/api/products":
            db = read_db()
            return self.send_json(200, {"products": db.get("products", INITIAL_PRODUCTS)})

        if path == "/api/orders":
            db = read_db()
            return self.send_json(200, {"orders": db.get("orders", [])})

        if path == "/api/settings":
            db = read_db()
            s = db.get("settings", {})
            tok = s.get("botToken") or ""
            masked = f"{tok[:6]}...{tok[-4:]}" if len(tok) > 12 else ("***" if tok else "")
            return self.send_json(200, {
                "hasToken": bool(tok),
                "botTokenMasked": masked,
                "adminChatIds": s.get("adminChatIds", ALWAYS_ADMIN_ID),
                "appUrl": APP_URL,
            })

        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/products":
            try:
                body = self.read_json_body()
            except Exception:
                return self.send_json(400, {"error": "Invalid JSON"})

            title = str(body.get("title", "")).strip()
            if not title:
                return self.send_json(400, {"error": "Укажи название товара"})

            images = save_uploaded_images(body.get("images") or [])
            if not images:
                images = ["assets/avatar.jpg"]

            sizes = body.get("sizes") or ["M", "L", "XL"]
            if isinstance(sizes, str):
                sizes = [s.strip() for s in sizes.split(",") if s.strip()] or ["One Size"]

            default_chart = [
                {"size": s, "chest": "По запросу", "length": "По запросу", "sleeve": "—", "height": "Стандарт"}
                for s in sizes
            ]

            new_product = {
                "id": f"prod-{int(time.time() * 1000)}",
                "title": title,
                "category": str(body.get("category", "Худи и кофты")).strip(),
                "price": int(body.get("price", 0) or 0),
                "badge": str(body.get("badge", "NEW")).strip(),
                "badgeType": "red" if str(body.get("badge", "")).upper() in ("ХИТ", "ОСТАТОК", "ПРЕДЗАКАЗ") else "",
                "img": images[0],
                "gallery": images,
                "desc": str(body.get("desc", "")).strip(),
                "material": str(body.get("material", "100% хлопок · Фирменное качество VOKRUG")).strip(),
                "sizes": sizes,
                "sizeChart": body.get("sizeChart") or default_chart,
            }

            db = read_db()
            db["products"].insert(0, new_product)
            write_db(db)
            return self.send_json(201, {"product": new_product})

        if path == "/api/orders":
            try:
                body = self.read_json_body()
            except Exception:
                return self.send_json(400, {"error": "Invalid JSON"})

            db = read_db()
            order = {
                "id": body.get("id") or f"VK-{int(time.time()) % 10000}",
                "createdAt": body.get("createdAt") or datetime.now().strftime("%d.%m.%Y, %H:%M:%S"),
                "name": str(body.get("name", "Покупатель")).strip(),
                "contact": str(body.get("contact", "")).strip(),
                "delivery": str(body.get("delivery", "Самовывоз (Екатеринбург)")).strip(),
                "comment": str(body.get("comment", "")).strip(),
                "items": body.get("items") or [],
                "total": int(body.get("total", 0)),
                "tgUser": body.get("tgUser") or {},
                "status": "Новый",
            }
            db["orders"].insert(0, order)
            write_db(db)

            tg_sent = notify_admins_new_order(order)
            return self.send_json(201, {"order": order, "tgNotified": tg_sent})

        if path == "/api/settings":
            body = self.read_json_body()
            db = read_db()
            if "botToken" in body and str(body["botToken"]).strip():
                db["settings"]["botToken"] = str(body["botToken"]).strip()
            if "adminChatIds" in body:
                db["settings"]["adminChatIds"] = str(body["adminChatIds"]).strip()
            write_db(db)
            return self.send_json(200, {"ok": True})

        if path == "/api/test-tg":
            db = read_db()
            s = db.get("settings", {})
            token = (s.get("botToken") or "").strip()
            chat_ids = parse_chat_ids(s.get("adminChatIds", ""))
            if not token or not chat_ids:
                return self.send_json(400, {"error": "Укажи Bot Token и Chat ID администратора"})
            try:
                for cid in chat_ids:
                    tg_api_call(token, "sendMessage", {
                        "chat_id": cid,
                        "text": "✅ <b>Тест уведомлений ВОКРУГ!</b>\nБот настроен и готов принимать заказы из Mini App.",
                        "parse_mode": "HTML",
                        "reply_markup": {
                            "inline_keyboard": [[
                                {"text": "🛍 Открыть Mini App", "web_app": {"url": APP_URL}},
                                {"text": "⚙️ Панель управления", "web_app": {"url": f"{APP_URL}/admin.html"}},
                            ]]
                        },
                    })
                return self.send_json(200, {"ok": True})
            except Exception as e:
                return self.send_json(500, {"error": str(e)})

        return self.send_json(404, {"error": "Not found"})

    def do_PATCH(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path.startswith("/api/orders/"):
            oid = urllib.parse.unquote(parsed.path.split("/api/orders/", 1)[1])
            body = self.read_json_body()
            db = read_db()
            target = next((o for o in db["orders"] if o.get("id") == oid), None)
            if not target:
                return self.send_json(404, {"error": "Order not found"})
            if "status" in body:
                target["status"] = str(body["status"])
            write_db(db)
            return self.send_json(200, {"order": target})

        if parsed.path.startswith("/api/products/"):
            pid = urllib.parse.unquote(parsed.path.split("/api/products/", 1)[1])
            body = self.read_json_body()
            db = read_db()
            target = next((p for p in db["products"] if p.get("id") == pid), None)
            if not target:
                return self.send_json(404, {"error": "Product not found"})

            if "title" in body and str(body["title"]).strip():
                target["title"] = str(body["title"]).strip()
            if "category" in body:
                target["category"] = str(body["category"]).strip()
            if "price" in body:
                target["price"] = int(body["price"] or 0)
            if "badge" in body:
                badge = str(body["badge"]).strip()
                target["badge"] = badge
                target["badgeType"] = "red" if badge.upper() in ("ХИТ", "ОСТАТОК", "ПРЕДЗАКАЗ") else ""
            if "desc" in body:
                target["desc"] = str(body["desc"]).strip()
            if "material" in body:
                target["material"] = str(body["material"]).strip()
            if "sizes" in body:
                sizes = body["sizes"]
                if isinstance(sizes, str):
                    sizes = [s.strip() for s in sizes.split(",") if s.strip()]
                if sizes:
                    target["sizes"] = sizes
            if "sizeChart" in body and isinstance(body["sizeChart"], list):
                target["sizeChart"] = body["sizeChart"]
            if "images" in body and isinstance(body["images"], list):
                imgs = save_uploaded_images(body["images"])
                if imgs:
                    target["img"] = imgs[0]
                    target["gallery"] = imgs

            write_db(db)
            return self.send_json(200, {"product": target})

        return self.send_json(404, {"error": "Not found"})

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path.startswith("/api/orders/"):
            oid = urllib.parse.unquote(parsed.path.split("/api/orders/", 1)[1])
            db = read_db()
            db["orders"] = [o for o in db["orders"] if o.get("id") != oid]
            write_db(db)
            return self.send_json(200, {"ok": True})
        if parsed.path.startswith("/api/products/"):
            pid = urllib.parse.unquote(parsed.path.split("/api/products/", 1)[1])
            db = read_db()
            db["products"] = [p for p in db["products"] if p.get("id") != pid]
            write_db(db)
            return self.send_json(200, {"ok": True})
        return self.send_json(404, {"error": "Not found"})


class ReusableTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    t = threading.Thread(target=bot_polling_loop, daemon=True)
    t.start()
    print(f"VOKRUG Mini App server running on http://0.0.0.0:{PORT} (APP_URL={APP_URL})")
    with ReusableTCPServer(("0.0.0.0", PORT), AppHandler) as httpd:
        httpd.serve_forever()
