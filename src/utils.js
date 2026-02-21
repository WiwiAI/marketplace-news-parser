const crypto = require('crypto');

function makeHash(input) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

function normalizeText(text = '') {
  return String(text).replace(/\s+/g, ' ').trim();
}

function hasKeyword(item, keywords) {
  if (!keywords.length) return true;

  const haystack = [
    item.title || '',
    item.description || '',
    item.text || ''
  ]
    .join(' ')
    .toLowerCase();

  return keywords.some((k) => haystack.includes(k));
}

function toIsoDate(dateValue) {
  if (!dateValue) return null;
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

module.exports = { makeHash, normalizeText, hasKeyword, toIsoDate };
