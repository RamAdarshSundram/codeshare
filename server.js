const express = require('express');
const path = require('path');
const storage = require('./storage');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function generateUniqueCode() {
  let code;
  let exists = true;
  for (let i = 0; i < 5; i++) {
    code = generateCode();
    exists = await storage.has(code);
    if (!exists) break;
  }
  return code;
}

app.post('/api/create', async (req, res) => {
  try {
    const { text } = req.body;
    if (typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required.' });
    }
    if (text.length > 200000) {
      return res.status(400).json({ error: 'Text is too long (max 200,000 characters).' });
    }

    const code = await generateUniqueCode();
    await storage.set(code, { text, createdAt: Date.now() });

    res.json({ code });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error, please try again.' });
  }
});

app.post('/api/access', async (req, res) => {
  try {
    const { code } = req.body;
    if (typeof code !== 'string' || !/^\d{6}$/.test(code.trim())) {
      return res.status(400).json({ error: 'Enter a valid 6-digit code.' });
    }

    const entry = await storage.get(code.trim());
    if (!entry) {
      return res.status(404).json({ error: 'No text found for that code.' });
    }

    res.json({ text: entry.text, createdAt: entry.createdAt });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error, please try again.' });
  }
});

app.post('/api/burn', async (req, res) => {
  try {
    const { code } = req.body;
    if (typeof code !== 'string') return res.status(400).json({ error: 'Code required.' });
    await storage.remove(code.trim());
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error, please try again.' });
  }
});

app.listen(PORT, () => {
  console.log(`CodeShare running on http://localhost:${PORT}`);
  console.log(`Storage backend: ${storage.USE_REDIS ? 'Upstash Redis' : 'local data.json file'}`);
});
