const cron = require('node-cron');
const { config, validateConfig } = require('./config');
const { fetchRss } = require('./sources/rss');
const { fetchHtml } = require('./sources/html');
const { sendToTelegram } = require('./telegram');
const { makeHash, hasKeyword } = require('./utils');
const { loadState, saveState, isSent, markAsSent } = require('./state');

async function collectNews() {
  const rssPromises = config.rssSources.map(async (source) => {
    try {
      return await fetchRss(source);
    } catch (e) {
      console.error(`[RSS] ${source}: ${e.message}`);
      return [];
    }
  });

  const htmlPromises = config.htmlSources.map(async (source) => {
    try {
      return await fetchHtml(source);
    } catch (e) {
      console.error(`[HTML] ${source}: ${e.message}`);
      return [];
    }
  });

  const results = await Promise.all([...rssPromises, ...htmlPromises]);
  return results.flat();
}

function prepareItems(rawItems, state) {
  const unique = new Map();

  for (const item of rawItems) {
    const hash = makeHash(`${item.link}|${item.title}`);
    if (isSent(state, hash)) continue;
    if (!hasKeyword(item, config.keywords)) continue;
    unique.set(hash, { ...item, hash });
  }

  return Array.from(unique.values())
    .sort((a, b) => {
      const ad = a.date ? new Date(a.date).getTime() : 0;
      const bd = b.date ? new Date(b.date).getTime() : 0;
      return bd - ad;
    })
    .slice(0, config.maxItemsPerRun);
}

async function runOnce() {
  console.log(`[RUN] Start ${new Date().toISOString()}`);

  const state = loadState(config.stateFile);
  const rawItems = await collectNews();
  const news = prepareItems(rawItems, state);

  console.log(`[RUN] collected=${rawItems.length}, filtered=${news.length}`);

  for (const item of news) {
    try {
      await sendToTelegram({
        botToken: config.telegramBotToken,
        chatId: config.telegramChatId,
        item
      });
      markAsSent(state, item.hash);
      console.log(`[SEND] ${item.title}`);
    } catch (e) {
      const tgDetails = e.response?.data ? ` | ${JSON.stringify(e.response.data)}` : '';
      console.error(`[TELEGRAM] ${item.link}: ${e.message}${tgDetails}`);
    }
  }

  saveState(config.stateFile, state);
  console.log(`[RUN] done`);
}

function main() {
  validateConfig();

  runOnce().catch((e) => console.error(e));

  cron.schedule(
    config.cronSchedule,
    () => runOnce().catch((e) => console.error(e)),
    { timezone: config.tz }
  );

  console.log(`[CRON] schedule=${config.cronSchedule}, tz=${config.tz}`);
}

main();
