const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data.json');

const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const USE_REDIS = Boolean(UPSTASH_URL && UPSTASH_TOKEN);

// --- Upstash Redis REST helpers ---
async function redisCommand(...args) {
  const res = await fetch(`${UPSTASH_URL}/${args.map(encodeURIComponent).join('/')}`, {
    headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` },
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}

// --- local JSON file helpers (used when Redis env vars aren't set) ---
function loadLocal() {
  if (!fs.existsSync(DATA_FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {
    return {};
  }
}
function saveLocal(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// --- public API ---
async function get(code) {
  if (USE_REDIS) {
    const raw = await redisCommand('GET', `codeshare:${code}`);
    return raw ? JSON.parse(raw) : null;
  }
  const data = loadLocal();
  return data[code] || null;
}

async function set(code, entry) {
  if (USE_REDIS) {
    await redisCommand('SET', `codeshare:${code}`, JSON.stringify(entry));
    return;
  }
  const data = loadLocal();
  data[code] = entry;
  saveLocal(data);
}

async function has(code) {
  if (USE_REDIS) {
    const exists = await redisCommand('EXISTS', `codeshare:${code}`);
    return exists === 1;
  }
  const data = loadLocal();
  return Boolean(data[code]);
}

async function remove(code) {
  if (USE_REDIS) {
    await redisCommand('DEL', `codeshare:${code}`);
    return;
  }
  const data = loadLocal();
  delete data[code];
  saveLocal(data);
}

module.exports = { get, set, has, remove, USE_REDIS };
