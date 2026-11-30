const MAX = { name: 80, contact: 120, message: 1500 };

const esc = (s) =>
  String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

const json = (statusCode, obj) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(obj),
});

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed" });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return json(500, { error: "Telegram sozlanmagan" });

  let data;
  try {
    data = JSON.parse(event.body || "{}");
  } catch {
    return json(400, { error: "Noto'g'ri so'rov" });
  }

  if (data.website) return json(200, { ok: true });

  const name = String(data.name || "").trim().slice(0, MAX.name);
  const contact = String(data.contact || "").trim().slice(0, MAX.contact);
  const message = String(data.message || "").trim().slice(0, MAX.message);
  if (!name || !contact || !message) return json(400, { error: "Maydonlar to'ldirilmagan" });

  const text =
    `📩 <b>MICEDAY — yangi xabar</b>\n\n` +
    `👤 <b>Ism:</b> ${esc(name)}\n` +
    `📞 <b>Aloqa:</b> ${esc(contact)}\n` +
    `🌐 <b>Til:</b> ${esc(String(data.lang || "").slice(0, 5))}\n\n` +
    `💬 ${esc(message)}`;

  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
    });
    if (!r.ok) return json(502, { error: "Telegram xatosi" });
    return json(200, { ok: true });
  } catch {
    return json(502, { error: "Telegramga ulanib bo'lmadi" });
  }
};
