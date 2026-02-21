const Parser = require('rss-parser');
const { normalizeText, toIsoDate } = require('../utils');

const parser = new Parser({ timeout: 15000 });

async function fetchRss(sourceUrl) {
  const feed = await parser.parseURL(sourceUrl);
  const items = (feed.items || []).map((item) => ({
    source: sourceUrl,
    sourceType: 'rss',
    title: normalizeText(item.title),
    description: normalizeText(item.contentSnippet || item.summary || item.content || ''),
    text: normalizeText(item.content || item["content:encoded"] || ''),
    link: item.link,
    date: toIsoDate(item.isoDate || item.pubDate || item.published),
    media: item.enclosure?.url || null
  }));

  return items.filter((x) => x.title && x.link);
}

module.exports = { fetchRss };
