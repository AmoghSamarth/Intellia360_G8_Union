/**
 * Optional standalone Node HTTP proxy for /api/tts in production static deployments.
 * Serves /api/tts using server-side VITE_ELEVENLABS_API_KEY from .env.local
 * with SHA-256 disk caching in public/assets/audio/questions/.
 *
 * Usage:
 *   node scripts/tts_server.js
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(ROOT_DIR, '.env.local') });

const PORT = Number(process.env.TTS_PORT || 3001);
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL_ID = 'eleven_multilingual_v2';
const CACHE_DIR = path.join(ROOT_DIR, 'public', 'assets', 'audio', 'questions');

const STYLE_SETTINGS = {
  question: { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  correct: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  wrong: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  hint: { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  explanation: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  statement: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  celebration: { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  thinking: { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
};

const server = http.createServer(async (req, res) => {
  if (req.url !== '/api/tts' || req.method !== 'POST') {
    res.statusCode = 404;
    res.end('Not found');
    return;
  }

  const apiKey = (process.env.ELEVENLABS_API_KEY || process.env.VITE_ELEVENLABS_API_KEY || '').trim();
  if (!apiKey) {
    res.statusCode = 503;
    res.end('TTS unavailable');
    return;
  }

  try {
    let body = '';
    for await (const chunk of req) body += chunk;
    const { text = '', style = 'question' } = JSON.parse(body || '{}');
    const spokenText = String(text).trim();
    if (!spokenText || spokenText.length > 600) {
      res.statusCode = 400;
      res.end('Invalid text');
      return;
    }

    const hash = crypto.createHash('sha256').update(`${style}::${spokenText}`, 'utf8').digest('hex').slice(0, 12);
    const cacheFile = path.join(CACHE_DIR, `dyn_${hash}.mp3`);

    if (fs.existsSync(cacheFile) && fs.statSync(cacheFile).size > 512) {
      res.setHeader('Content-Type', 'audio/mpeg');
      fs.createReadStream(cacheFile).pipe(res);
      return;
    }

    const upstream = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify({
          text: spokenText,
          model_id: MODEL_ID,
          voice_settings: STYLE_SETTINGS[style] || STYLE_SETTINGS.question,
        }),
      }
    );

    if (!upstream.ok) {
      res.statusCode = upstream.status;
      res.end('Upstream TTS error');
      return;
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(cacheFile, buf);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.end(buf);
  } catch {
    res.statusCode = 500;
    res.end('TTS error');
  }
});

server.listen(PORT, () => {
  console.log(`Union Quest TTS proxy listening on http://127.0.0.1:${PORT}/api/tts`);
});
