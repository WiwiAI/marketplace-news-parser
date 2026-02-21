const axios = require('axios');

function escapeHtml(text = '') {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildMessage(item) {
  const title = escapeHtml(item.title || 'Без заголовка');
  const desc = escapeHtml((item.description || '').slice(0, 800));
  const date = item.date ? new Date(item.date).toLocaleString('ru-RU') : 'дата не указана';

  return [
    `📰 <b>${title}</b>`,
    '',
    desc || 'Описание отсутствует',
    '',
    `📅 ${date}`,
    `🔗 <a href="${item.link}">Источник</a>`
  ].join('\n');
}

async function sendToTelegram({ botToken, chatId, item }) {
  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
  const payload = {
    chat_id: chatId,
    text: buildMessage(item),
    parse_mode: 'HTML',
    disable_web_page_preview: false
  };

  await axios.post(url, payload, { timeout: 15000 });
}

module.exports = { sendToTelegram };
