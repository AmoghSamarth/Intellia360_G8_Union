/**
 * Offline ElevenLabs Question Audio Generator for Union Quest (Grade 8)
 * - Reads VITE_ELEVENLABS_API_KEY strictly from .env.local via dotenv
 * - Never prints or logs the API key
 * - Generates MP3 files in public/assets/audio/questions/
 * - Skips existing valid MP3s; retries with exponential backoff; >=500ms rate limit
 * - Auto-writes src/utils/questionAudioMap.js safely after generation
 *
 * Usage:
 *   npm run audio:questions
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

import {
  REFLECT_RECAP_QUESTIONS,
  STORY_SLIDES,
  WONDER_QUESTIONS,
} from '../src/data/storyData.js';
import {
  STATION_1_ACTIVITIES,
  STATION_2_ACTIVITIES,
  STATION_3_ACTIVITIES,
} from '../src/data/simulationData.js';
import { FIXED_PRACTICE_QUESTIONS } from '../src/utils/questionGenerator.js';
import { formatMathForSpeech } from '../src/utils/ttsTextFormatter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const ENV_LOCAL_PATH = path.join(ROOT_DIR, '.env.local');
const OUT_DIR = path.join(ROOT_DIR, 'public', 'assets', 'audio', 'questions');
const MAP_PATH = path.join(ROOT_DIR, 'src', 'utils', 'questionAudioMap.js');

// Load secret key from .env.local using dotenv
dotenv.config({ path: ENV_LOCAL_PATH });

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2'; // Alice
const MODEL_ID = 'eleven_multilingual_v2';
const QUESTION_VOICE_SETTINGS = {
  stability: 0.20,
  similarity_boost: 0.55,
  style: 0.55,
  use_speaker_boost: true,
};

const MIN_DELAY_MS = 500;
const MAX_RETRIES = 3;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function sha256Short(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 10);
}

function isValidMp3Buffer(buf) {
  if (!buf || buf.length < 512) return false;
  // Check for ID3 header ("ID3") or MPEG frame sync (0xFF 0xE0..0xFF)
  const isId3 = buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33;
  const isMpegSync = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
  return isId3 || isMpegSync;
}

function isValidExistingMp3(filePath) {
  try {
    if (!fs.existsSync(filePath)) return false;
    const buf = fs.readFileSync(filePath);
    return isValidMp3Buffer(buf);
  } catch {
    return false;
  }
}

function collectAllUniqueQuestions() {
  const rawEntries = [
    ...WONDER_QUESTIONS.map((q) => ({ id: q.id, text: q.question })),
    ...STORY_SLIDES.filter((s) => s.quote && s.quote.includes('?')).map((s) => ({
      id: `story_${s.id}_quote`,
      text: s.quote,
    })),
    { id: 'sim_1a', text: STATION_1_ACTIVITIES.act1A.desc },
    { id: 'sim_1b', text: STATION_1_ACTIVITIES.act1B.desc },
    { id: 'sim_1c', text: STATION_1_ACTIVITIES.act1C.desc },
    { id: 'sim_2a', text: STATION_2_ACTIVITIES.act2A.desc },
    { id: 'sim_2b', text: STATION_2_ACTIVITIES.act2B.desc },
    { id: 'sim_2c', text: STATION_2_ACTIVITIES.act2C.desc },
    { id: 'sim_3a', text: STATION_3_ACTIVITIES.act3A.desc },
    { id: 'sim_3b', text: STATION_3_ACTIVITIES.act3B.desc },
    { id: 'sim_3c', text: STATION_3_ACTIVITIES.act3C.desc },
    ...FIXED_PRACTICE_QUESTIONS.map((q) => ({ id: q.id, text: q.text })),
    ...REFLECT_RECAP_QUESTIONS.map((q) => ({ id: `reflect_${q.id}`, text: q.question })),
    {
      id: 'reflect_prompt',
      text: "In your own words, explain to SetBot what A ∪ B means and give one real-world example where overlapping items shouldn't be counted twice!",
    },
  ];

  // Deduplicate identical exact text strings
  const seenText = new Set();
  const unique = [];
  for (const item of rawEntries) {
    const exactText = item.text.trim();
    if (!exactText || seenText.has(exactText)) continue;
    seenText.add(exactText);
    const hash = sha256Short(exactText);
    const fileName = `${item.id}_${hash}.mp3`;
    unique.push({
      id: item.id,
      hash,
      text: exactText,
      ttsText: formatMathForSpeech(exactText),
      fileName,
      publicPath: `/assets/audio/questions/${fileName}`,
      diskPath: path.join(OUT_DIR, fileName),
    });
  }
  return unique;
}

async function synthesizeWithRetry(apiKey, ttsText) {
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
            voice_settings: QUESTION_VOICE_SETTINGS,
          }),
        }
      );

      if (response.ok) {
        const buffer = Buffer.from(await response.arrayBuffer());
        if (!isValidMp3Buffer(buffer)) {
          throw new Error('Received invalid MP3 payload from ElevenLabs.');
        }
        return buffer;
      }

      const status = response.status;
      const errBody = await response.text();
      // Do not retry auth failures (401/403)
      if (status === 401 || status === 403) {
        throw new Error(`Authentication failed (HTTP ${status}). Check .env.local key.`);
      }
      if (attempt === MAX_RETRIES) {
        throw new Error(`HTTP ${status}: ${errBody.slice(0, 180)}`);
      }
      const backoffMs = 1000 * Math.pow(2, attempt);
      await sleep(backoffMs);
    } catch (err) {
      if (attempt === MAX_RETRIES || /Authentication failed/.test(err.message)) {
        throw err;
      }
      const backoffMs = 1000 * Math.pow(2, attempt);
      await sleep(backoffMs);
    }
    attempt++;
  }
  throw new Error('Exhausted retries');
}

function writeQuestionAudioMap(entries) {
  const byId = {};
  const byText = {};

  for (const e of entries) {
    byId[e.id] = {
      id: e.id,
      text: e.text,
      ttsText: e.ttsText,
      file: e.publicPath,
      hash: e.hash,
    };
    byText[e.text] = e.publicPath;
  }

  const content = `/* Auto-generated by scripts/generate_question_audio.js — DO NOT EDIT MANUALLY */

export const questionAudioMap = ${JSON.stringify(byId, null, 2)};

export const questionAudioByText = ${JSON.stringify(byText, null, 2)};

export function resolveQuestionAudio(idOrText) {
  if (!idOrText) return null;
  if (questionAudioMap[idOrText]) return questionAudioMap[idOrText];
  const file = questionAudioByText[String(idOrText).trim()];
  if (file) {
    return { text: String(idOrText).trim(), file };
  }
  return null;
}
`;
  fs.mkdirSync(path.dirname(MAP_PATH), { recursive: true });
  fs.writeFileSync(MAP_PATH, content, 'utf8');
}

async function main() {
  const apiKey = (process.env.VITE_ELEVENLABS_API_KEY || '').trim();
  if (!apiKey) {
    console.error('Error: VITE_ELEVENLABS_API_KEY is missing in .env.local');
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const questions = collectAllUniqueQuestions();

  console.log(`Discovered ${questions.length} unique fixed questions.`);
  console.log(`Voice: Alice (${VOICE_ID}) | Model: ${MODEL_ID} | Style: question`);

  const mappedEntries = [];
  let generatedCount = 0;
  let skippedCount = 0;
  const failed = [];

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const progress = `[${i + 1}/${questions.length}]`;

    if (isValidExistingMp3(q.diskPath)) {
      console.log(`${progress} Skipped (valid cache): ${q.fileName}`);
      skippedCount++;
      mappedEntries.push(q);
      continue;
    }

    try {
      const mp3Buffer = await synthesizeWithRetry(apiKey, q.ttsText);
      fs.writeFileSync(q.diskPath, mp3Buffer);
      console.log(`${progress} Generated: ${q.fileName} (${mp3Buffer.length} bytes)`);
      generatedCount++;
      mappedEntries.push(q);
    } catch (err) {
      console.error(`${progress} FAILED (${q.id}): ${err.message}`);
      failed.push({ id: q.id, reason: err.message });
    }

    if (i < questions.length - 1) {
      await sleep(MIN_DELAY_MS);
    }
  }

  // Write map strictly for verified, existing MP3s so map is never corrupted
  const verifiedEntries = mappedEntries.filter((e) => isValidExistingMp3(e.diskPath));
  writeQuestionAudioMap(verifiedEntries);

  console.log('\n--- Question Audio Summary ---');
  console.log(`Total unique questions: ${questions.length}`);
  console.log(`Newly generated MP3s: ${generatedCount}`);
  console.log(`Skipped existing MP3s: ${skippedCount}`);
  console.log(`Total mapped valid MP3s: ${verifiedEntries.length}`);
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
