const path = require('path');
const fs = require('fs');
require('dotenv').config();

function splitCsv(value) {
  return (value || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
}

const config = {
  cronSchedule: process.env.CRON_SCHEDULE || '*/30 * * * *',
  tz: process.env.TZ || 'Europe/Moscow',
  keywords: splitCsv(process.env.KEYWORDS).map((k) => k.toLowerCase()),
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
  telegramChatId: process.env.TELEGRAM_CHAT_ID,
  rssSources: splitCsv(process.env.RSS_SOURCES),
  htmlSources: splitCsv(process.env.HTML_SOURCES),
  maxItemsPerRun: Number(process.env.MAX_ITEMS_PER_RUN || 20),
  stateFile: path.resolve(process.cwd(), 'data', 'state.json')
};

function validateConfig() {
  const missing = [];
  if (!config.telegramBotToken) missing.push('TELEGRAM_BOT_TOKEN');
  if (!config.telegramChatId) missing.push('TELEGRAM_CHAT_ID');
  if (config.rssSources.length + config.htmlSources.length === 0) {
    missing.push('RSS_SOURCES or HTML_SOURCES');
  }

  if (missing.length) {
    throw new Error(`Missing required config: ${missing.join(', ')}`);
  }

  const dataDir = path.dirname(config.stateFile);
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
}

module.exports = { config, validateConfig };
