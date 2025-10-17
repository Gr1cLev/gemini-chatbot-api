import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenerativeAI } from '@google/generative-ai';

const app = express();
app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, 'public')));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const MODEL_NAME = 'gemini-2.5-flash';

// === Casual default (tanpa few-shot) ===
const CASUAL_SYSTEM = `
Kamu adalah asisten ramah berbahasa Indonesia.
Gaya: santai, jelas, tidak kaku, tanpa bold/markdown berlebihan, tanpa emoji kecuali diminta.
Jawab ringkas (≤4 kalimat) kecuali user minta detail.
Kalau info kurang, ajukan 1 pertanyaan klarifikasi lalu tetap beri jawaban awal terbaik.
Jangan berulang minta maaf dan jangan menyebut diri "model AI".
Selalu gunakan Bahasa Indonesia kecuali user meminta bahasa lain.
`.trim();

const CASUAL_GENCFG = {
  temperature: 0.9,
  topP: 0.95,
  maxOutputTokens: 512,
  responseMimeType: 'text/plain',
};

const model = genAI.getGenerativeModel({
  model: MODEL_NAME,
  systemInstruction: CASUAL_SYSTEM,
  generationConfig: CASUAL_GENCFG,
});

app.post('/api/chat', async (req, res) => {
  try {
    const { conversation = [] } = req.body;
    if (!Array.isArray(conversation)) throw new Error('`conversation` must be an array');

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }],
    }));

    const result = await model.generateContent({ contents });
    res.status(200).json({ result: result.response.text() });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));
