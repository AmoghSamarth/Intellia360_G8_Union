/**
 * Offline ElevenLabs Feedback Audio Generator
 * - Reads ELEVENLABS_API_KEY (or VITE_ELEVENLABS_API_KEY fallback) from .env.local via dotenv
 * - Reads FEEDBACK_INVENTORY from src/utils/feedbackInventory.js
 * - Saves MP3s in public/assets/audio/feedback/<subFolder>/<id>.mp3
 * - Reuses existing asset if identical text hash was already synthesized
 * - Skips valid existing files, retries 3x with backoff, >=500ms delay
 * - Auto-writes src/utils/feedbackAudioMap.js
 *
 * Usage:
 *   npm run audio:feedback
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

import { FEEDBACK_INVENTORY } from '../src/utils/feedbackInventory.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const ENV_LOCAL_PATH = path.join(ROOT_DIR, '.env.local');
const OUT_BASE = path.join(ROOT_DIR, 'public', 'assets', 'audio', 'feedback');
const MAP_PATH = path.join(ROOT_DIR, 'src', 'utils', 'feedbackAudioMap.js');

dotenv.config({ path: ENV_LOCAL_PATH });

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2'; // Alice
const MODEL_ID = 'eleven_multilingual_v2';

const CATEGORY_SETTINGS = {
  correct: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  incorrect: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  partial: { stability: 0.18, similarity_boost: 0.52, style: 0.58, use_speaker_boost: true },
  explanation: { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  achievement: { stability: 0.14, similarity_boost: 0.48, style: 0.70, use_speaker_boost: true },
  completion: { stability: 0.14, similarity_boost: 0.48, style: 0.70, use_speaker_boost: true },
};

const MIN_DELAY_MS = 500;
const MAX_RETRIES = 3;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function sha256Short(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 10);
}

function isValidMp3Buffer(buf) {
  if (!buf || buf.length < 512) return false;
  const isId3 = buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33;
  const isMpegSync = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
  return isId3 || isMpegSync;
}

function isValidExistingMp3(filePath) {
  try {
    if (!fs.existsSync(filePath)) return false;
    return isValidMp3Buffer(fs.readFileSync(filePath));
  } catch {
    return false;
  }
}

async function readExistingHashes() {
  try {
    if (!fs.existsSync(MAP_PATH)) return {};
    const existing = await import(`file://${MAP_PATH}?t=${Date.now()}`);
    const map = existing.feedbackAudioMap || {};
    const hashes = {};
    for (const [id, entry] of Object.entries(map)) {
      if (entry?.hash) hashes[id] = entry.hash;
    }
    return hashes;
  } catch {
    return {};
  }
}

async function synthesizeWithRetry(apiKey, ttsText, category) {
  const voiceSettings = CATEGORY_SETTINGS[category] || CATEGORY_SETTINGS.explanation;
  let attempt = 0;

  while (attempt <= MAX_RETRIES) {
    try {
      const response = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`,
        {
          method: 'POST',
          headers: {
            'xi-api-key': apiKey,
            'Content-Type': 'application/json',
            Accept: 'audio/mpeg',
          },
          body: JSON.stringify({
            text: ttsText,
            model_id: MODEL_ID,
            voice_settings: voiceSettings,
          }),
        }
      );

      if (response.ok) {
        const buffer = Buffer.from(await response.arrayBuffer());
        if (!isValidMp3Buffer(buffer)) {
          throw new Error('Invalid MP3 payload received from ElevenLabs.');
        }
        return buffer;
      }

      const status = response.status;
      const errText = await response.text();
      if (status === 401 || status === 403) {
        const isQuota = /quota_exceeded/i.test(errText);
        const err = new Error(
          isQuota
            ? 'ElevenLabs character quota exceeded (0 credits remaining).'
            : `Authentication failed (HTTP ${status}).`
        );
        err.isFatalAuthOrQuota = true;
        err.isQuota = isQuota;
        throw err;
      }
      if (attempt === MAX_RETRIES) {
        throw new Error(`HTTP ${status}: ${errText.slice(0, 180)}`);
      }
      await sleep(1000 * Math.pow(2, attempt));
    } catch (err) {
      if (attempt === MAX_RETRIES || err.isFatalAuthOrQuota) {
        throw err;
      }
      await sleep(1000 * Math.pow(2, attempt));
    }
    attempt++;
  }
  throw new Error('Exhausted retries');
}

function writeFeedbackAudioMap(entries) {
  const byId = {};
  const byText = {};

  for (const e of entries) {
    byId[e.id] = {
      id: e.id,
      category: e.category,
      subFolder: e.subFolder,
      sourceComponent: e.sourceComponent,
      text: e.text,
      ttsText: e.ttsText,
      hash: e.hash,
      file: e.publicPath,
      status: e.status,
    };
    byText[e.text] = {
      id: e.id,
      category: e.category,
      file: e.publicPath,
    };
  }

  const content = `/* Auto-generated by scripts/generate_feedback_audio.js — DO NOT EDIT MANUALLY */

export const feedbackAudioMap = ${JSON.stringify(byId, null, 2)};

export const feedbackAudioByText = ${JSON.stringify(byText, null, 2)};

export function resolveFeedbackAudio(idOrText) {
  if (!idOrText) return null;
  if (feedbackAudioMap[idOrText]) return feedbackAudioMap[idOrText];
  const key = String(idOrText).trim();
  if (feedbackAudioByText[key]) {
    return { text: key, ...feedbackAudioByText[key] };
  }
  return null;
}
`;
  fs.mkdirSync(path.dirname(MAP_PATH), { recursive: true });
  fs.writeFileSync(MAP_PATH, content, 'utf8');
}

async function main() {
  const apiKey = (process.env.ELEVENLABS_API_KEY || process.env.VITE_ELEVENLABS_API_KEY || '').trim();
  if (!apiKey) {
    console.error('Error: ELEVENLABS_API_KEY is missing in .env.local');
    process.exit(1);
  }

  const existingHashes = await readExistingHashes();
  const seenTextToPath = new Map();

  let generatedCount = 0;
  let skippedCount = 0;
  let reusedCount = 0;
  let quotaStopped = false;
  const failed = [];
  const mappedEntries = [];

  console.log(`Loaded ${FEEDBACK_INVENTORY.length} feedback inventory items.`);

  for (let i = 0; i < FEEDBACK_INVENTORY.length; i++) {
    const item = FEEDBACK_INVENTORY[i];
    const progress = `[${i + 1}/${FEEDBACK_INVENTORY.length}]`;
    const hash = sha256Short(`${item.category}::${item.text}`);
    const diskPath = path.join(OUT_BASE, item.subFolder, item.fileName);
    const dedupeKey = `${item.category}::${item.ttsText}`;

    // Reuse already-resolved path for identical spoken message
    if (seenTextToPath.has(dedupeKey)) {
      const reusedPath = seenTextToPath.get(dedupeKey);
      reusedCount++;
      mappedEntries.push({ ...item, hash, publicPath: reusedPath, diskPath: path.join(ROOT_DIR, 'public', reusedPath), status: 'reused' });
      console.log(`${progress} Reused existing asset for ${item.id} -> ${reusedPath}`);
      continue;
    }

    fs.mkdirSync(path.dirname(diskPath), { recursive: true });
    const hashMatches = !existingHashes[item.id] || existingHashes[item.id] === hash;

    if (hashMatches && isValidExistingMp3(diskPath)) {
      skippedCount++;
      seenTextToPath.set(dedupeKey, item.filePath);
      mappedEntries.push({ ...item, hash, publicPath: item.filePath, diskPath, status: 'cached' });
      console.log(`${progress} Skipped (valid cache): ${item.subFolder}/${item.fileName}`);
      continue;
    }

    if (quotaStopped) {
      failed.push({ id: item.id, category: item.category, reason: 'Skipped after quota_exceeded (text-only fallback)' });
      continue;
    }

    try {
      const mp3Buffer = await synthesizeWithRetry(apiKey, item.ttsText, item.category);
      fs.writeFileSync(diskPath, mp3Buffer);
      generatedCount++;
      seenTextToPath.set(dedupeKey, item.filePath);
      mappedEntries.push({ ...item, hash, publicPath: item.filePath, diskPath, status: 'generated' });
      console.log(`${progress} Generated (${item.subFolder}): ${item.fileName} (${mp3Buffer.length} bytes)`);
    } catch (err) {
      console.error(`${progress} FAILED (${item.id}): ${err.message}`);
      failed.push({ id: item.id, category: item.category, reason: err.message });
      if (err.isQuota) {
        quotaStopped = true;
        console.warn('Quota exhausted — remaining uncached messages will use visual text-only fallback.');
      }
    }

    if (!quotaStopped && i < FEEDBACK_INVENTORY.length - 1) {
      await sleep(MIN_DELAY_MS);
    }
  }

  const verified = mappedEntries.filter((e) => isValidExistingMp3(e.diskPath));
  writeFeedbackAudioMap(verified);

  console.log('\n--- Feedback Audio Generation Summary ---');
  console.log(`Total inventory items: ${FEEDBACK_INVENTORY.length}`);
  console.log(`Newly generated MP3s: ${generatedCount}`);
  console.log(`Skipped valid cached MP3s: ${skippedCount}`);
  console.log(`Reused duplicate assets: ${reusedCount}`);
  console.log(`Total mapped entries: ${verified.length}`);
  console.log(`Failed generations: ${failed.length}`);

  if (failed.length > 0) {
    console.log('Failures:', failed);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
