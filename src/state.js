const fs = require('fs');

function loadState(filePath) {
  if (!fs.existsSync(filePath)) {
    return { sentHashes: [] };
  }

  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.sentHashes)) return { sentHashes: [] };
    return parsed;
  } catch {
    return { sentHashes: [] };
  }
}

function saveState(filePath, state) {
  fs.writeFileSync(filePath, JSON.stringify(state, null, 2));
}

function markAsSent(state, hash, max = 3000) {
  state.sentHashes.push(hash);
  if (state.sentHashes.length > max) {
    state.sentHashes = state.sentHashes.slice(-max);
  }
}

function isSent(state, hash) {
  return state.sentHashes.includes(hash);
}

module.exports = { loadState, saveState, markAsSent, isSent };
