// The new-order message for the shop owner's phone, sent through a Telegram bot.
// Used by the server (worker.mjs) and, on the GitHub test link only, by the checkout page itself.
(function () {
  const PAY = { cod: 'Cash on delivery', instapay: 'InstaPay' };
  const H = s => String(s == null ? '' : s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const egp = n => 'EGP ' + (Number(n) || 0).toLocaleString('en-US');

  function text(o, test) {
    if (!o || !o.no) return '✅ <b>3DIVORY: alerts work!</b>\nYou will get a message like this for every new order.';
    return [
      `${test ? '🧪 TEST · ' : ''}🛒 <b>New order #${H(o.no)}</b> · ${egp(o.total)}`,
      o.status === 'pending' ? '⏳ <b>Waiting for InstaPay</b>: approve it once the transfer arrives.' : '',
      ...(o.items || []).map(i => `• ${i.q} x ${H(i.name)}`),
      `📍 ${H(o.gov)} · ${H(PAY[o.pay] || o.pay)}`
    ].filter(Boolean).join('\n');
  }

  // a form-encoded POST: browsers send it without asking Telegram first, and it can finish after the page closes
  function send(token, chat, o, adminUrl, test, keepalive) {
    const body = new URLSearchParams({ chat_id: chat, text: text(o, test), parse_mode: 'HTML', disable_web_page_preview: 'true' });
    if (/^https:/.test(adminUrl || '')) body.set('reply_markup', JSON.stringify({ inline_keyboard: [[{ text: o && o.no ? `Open order #${o.no}` : 'Open admin', url: adminUrl }]] }));
    return fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: 'POST', body, keepalive: !!keepalive })
      .then(r => r.json()).then(j => { if (!j.ok) throw new Error(j.description || 'telegram'); return j });
  }

  // who to send to: the last person who wrote to the bot (the shop owner sends it any message once)
  async function findChat(token) {
    const j = await fetch(`https://api.telegram.org/bot${token}/getUpdates`).then(r => r.json());
    if (!j.ok) throw Object.assign(new Error(j.description || 'bad token'), { code: 'token' });
    const m = (j.result || []).map(u => u.message || u.edited_message).filter(Boolean).pop();
    if (!m) throw Object.assign(new Error('no message yet'), { code: 'nomsg' });
    return String(m.chat.id);
  }

  window.TDXNotify = { text, send, findChat };
})();
