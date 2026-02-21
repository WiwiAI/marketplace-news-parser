const axios = require('axios');
const cheerio = require('cheerio');
const { normalizeText, toIsoDate } = require('../utils');

// Набор эвристик для типовых новостных страниц.
function extractArticles($, baseUrl) {
  const blocks = $('article').length ? $('article') : $('.news-item, .post, .entry, .article-item');

  const items = [];
  blocks.each((_, el) => {
    const node = $(el);
    const title = normalizeText(node.find('h1,h2,h3,.title,a[title]').first().text());
    const link = node.find('a[href]').first().attr('href');
    const absLink = link ? new URL(link, baseUrl).toString() : null;

    const description = normalizeText(
      node.find('p,.excerpt,.summary,.lead').first().text() || node.text().slice(0, 300)
    );

    const dateRaw =
      node.find('time').attr('datetime') ||
      node.find('time').text() ||
      node.find('.date,.published,.post-date').first().text();

    const media = node.find('img').first().attr('src');
    const absMedia = media ? new URL(media, baseUrl).toString() : null;

    if (title && absLink) {
      items.push({
        source: baseUrl,
        sourceType: 'html',
        title,
        description,
        text: description,
        link: absLink,
        date: toIsoDate(dateRaw),
        media: absMedia
      });
    }
  });

  // fallback: собрать по ссылкам, если article-блоков нет
  if (!items.length) {
    $('a[href]').each((_, a) => {
      const node = $(a);
      const title = normalizeText(node.text());
      const href = node.attr('href');
      if (!title || title.length < 30 || !href) return;
      const absLink = new URL(href, baseUrl).toString();
      items.push({
        source: baseUrl,
        sourceType: 'html',
        title,
        description: '',
        text: '',
        link: absLink,
        date: null,
        media: null
      });
    });
  }

  return items;
}

async function fetchHtml(sourceUrl) {
  const response = await axios.get(sourceUrl, {
    timeout: 15000,
    headers: {
      'User-Agent': 'Mozilla/5.0 (NewsParserBot/1.0)'
    }
  });

  const $ = cheerio.load(response.data);
  return extractArticles($, sourceUrl);
}

module.exports = { fetchHtml };
