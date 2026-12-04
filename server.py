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
PORT = int(os.environ.get("PORT", 8080))
APP_URL = (
    os.environ.get("RENDER_EXTERNAL_URL")
    or os.environ.get("APP_URL")
    or "https://vokrug-miniapp.onrender.com"
).rstrip("/")

DB_LOCK = threading.Lock()


DEFAULT_BOT_TOKEN = "9019113307:AAHQWsqsYC15C1-4oUL7lbbvjiFPHQGeO44"


def default_db():
    return {
        "settings": {
            "botToken": os.environ.get("BOT_TOKEN", DEFAULT_BOT_TOKEN),
            "adminChatIds": os.environ.get("ADMIN_CHAT_ID", ""),
        },
        "orders": [],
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
        return data


def write_db(data):
    with DB_LOCK:
        DB_PATH.parent.mkdir(parents=True, exist_ok=True)
        DB_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def parse_chat_ids(raw):
    parts = [p.strip() for p in re.split(r"[,;\s]+", str(raw or "")) if p.strip()]
    seen = []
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

    # Build convenient inline buttons for admin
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

    contact_row.append({"text": "📋 Админ-панель", "url": f"{APP_URL}/admin.html"})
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


def bot_polling_loop():
    """Long-poll Telegram updates for /start, /myid, and inline status buttons."""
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

                # Handle /start and /myid messages
                msg = upd.get("message")
                if msg and msg.get("text"):
                    chat_id = msg["chat"]["id"]
                    txt = msg["text"].strip()
                    if txt.startswith("/start"):
                        tg_api_call(token, "sendMessage", {
                            "chat_id": chat_id,
                            "text": (
                                "👋 <b>ВОКРУГ · VOKRUG BRAND</b>\n\n"
                                "Уличная одежда из Екатеринбурга.\n"
                                "Нажми кнопку ниже, чтобы открыть каталог, выбрать размер и оформить заказ:"
                            ),
                            "parse_mode": "HTML",
                            "reply_markup": {
                                "inline_keyboard": [[
                                    {"text": "🛍 Открыть магазин ВОКРУГ", "web_app": {"url": APP_URL}}
                                ]]
                            },
                        })
                    elif txt.startswith("/myid"):
                        tg_api_call(token, "sendMessage", {
                            "chat_id": chat_id,
                            "text": f"Твой Chat ID для админки: <code>{chat_id}</code>",
                            "parse_mode": "HTML",
                        })

                # Handle inline status callback buttons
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
                "adminChatIds": s.get("adminChatIds", ""),
                "appUrl": APP_URL,
            })

        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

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
                                {"text": "📋 Админ-панель", "url": f"{APP_URL}/admin.html"},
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
        return self.send_json(404, {"error": "Not found"})

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path.startswith("/api/orders/"):
            oid = urllib.parse.unquote(parsed.path.split("/api/orders/", 1)[1])
            db = read_db()
            db["orders"] = [o for o in db["orders"] if o.get("id") != oid]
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
