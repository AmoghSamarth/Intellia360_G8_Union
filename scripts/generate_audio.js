/**
 * Offline ElevenLabs Static MP3 Generator for Union Quest (Grade 8)
 * Reads VITE_ELEVENLABS_API_KEY from .env.local (or environment) and writes
 * MP3 files to public/assets/audio/ with 500ms rate-limiting.
 *
 * Usage:
 *   node scripts/generate_audio.js
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AUDIO_PHRASES } from '../src/data/audioMap.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(ROOT_DIR, 'public', 'assets', 'audio');

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL_ID = 'eleven_multilingual_v2';

const STYLE_SETTINGS = {
  celebration: { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question: { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis: { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking: { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
};

function loadEnvKey() {
  if (process.env.VITE_ELEVENLABS_API_KEY) return process.env.VITE_ELEVENLABS_API_KEY;
  for (const envFile of ['.env.local', '.env']) {
    const envPath = path.join(ROOT_DIR, envFile);
    if (!fs.existsSync(envPath)) continue;
    const content = fs.readFileSync(envPath, 'utf8');
    const match = content.match(/^VITE_ELEVENLABS_API_KEY\s*=\s*(.+)$/m);
    if (match) return match[1].trim().replace(/^["']|["']$/g, '');
  }
  return '';
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const apiKey = loadEnvKey();
  if (!apiKey) {
    console.error('Error: VITE_ELEVENLABS_API_KEY not found in .env.local or environment.');
    process.exit(1);
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  console.log(`Generating ${AUDIO_PHRASES.length} narration assets using Alice (${VOICE_ID})...`);

  for (const phrase of AUDIO_PHRASES) {
    const fileName = path.basename(phrase.file);
    const outPath = path.join(OUTPUT_DIR, fileName);
    const voiceSettings = STYLE_SETTINGS[phrase.style] || STYLE_SETTINGS.statement;

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text: phrase.ttsText || phrase.text,
        model_id: MODEL_ID,
        voice_settings: voiceSettings,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`Failed [${phrase.key}]: ${response.status} ${errText}`);
      continue;
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(outPath, buffer);
    console.log(`Saved ${fileName} (${buffer.length} bytes)`);
    await sleep(500);
  }

  console.log('Audio generation pass complete.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
