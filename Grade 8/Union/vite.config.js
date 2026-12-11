import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env.local') });

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL_ID = 'eleven_multilingual_v2';
const QUESTION_CACHE_DIR = path.join(__dirname, 'public', 'assets', 'audio', 'questions');
const FEEDBACK_CACHE_DIR = path.join(__dirname, 'public', 'assets', 'audio', 'feedback');

const STYLE_SETTINGS = {
  celebration: { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  correct: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  wrong: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  hint: { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  explanation: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  question: { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis: { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking: { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
};

/**
 * Server-side only TTS proxy middleware so VITE_ELEVENLABS_API_KEY
 * is NEVER exposed to browser bundles while dynamically generated questions
 * still receive cached ElevenLabs Alice narration.
 */
function elevenLabsTtsMiddleware() {
  const handleTts = async (req, res, next) => {
    if (req.url !== '/api/tts' || req.method !== 'POST') return next();

    const apiKey = (process.env.ELEVENLABS_API_KEY || process.env.VITE_ELEVENLABS_API_KEY || '').trim();
    if (!apiKey) {
      res.statusCode = 503;
      res.end('TTS unavailable');
      return;
    }

    try {
      let body = '';
      for await (const chunk of req) body += chunk;
      const parsed = JSON.parse(body || '{}');
      const spokenText = String(parsed.text || '').trim();
      const style = parsed.style || 'question';

      if (!spokenText || spokenText.length > 600) {
        res.statusCode = 400;
        res.end('Invalid text');
        return;
      }

      const hash = crypto.createHash('sha256').update(`${style}::${spokenText}`, 'utf8').digest('hex').slice(0, 12);
      const isFeedbackStyle = ['correct', 'wrong', 'hint', 'explanation', 'encouragement'].includes(style);
      const targetDir = isFeedbackStyle ? FEEDBACK_CACHE_DIR : QUESTION_CACHE_DIR;
      const cacheFile = path.join(targetDir, `dyn_${hash}.mp3`);

      if (fs.existsSync(cacheFile) && fs.statSync(cacheFile).size > 512) {
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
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

      const mp3Buf = Buffer.from(await upstream.arrayBuffer());
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(cacheFile, mp3Buf);

      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.end(mp3Buf);
    } catch {
      res.statusCode = 500;
      res.end('TTS server error');
    }
  };

  return {
    name: 'elevenlabs-server-tts-proxy',
    configureServer(server) {
      server.middlewares.use(handleTts);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handleTts);
    },
  };
}

export default defineConfig({
  plugins: [react(), elevenLabsTtsMiddleware()],
  // Prevent VITE_ELEVENLABS_API_KEY from ever being exposed to client bundles
  envPrefix: 'PUBLIC_',
  server: {
    port: 3000,
    open: true,
  },
});
