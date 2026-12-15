/**
 * Cleans orphaned .mp3 files in public/assets/audio/ that are not referenced by AUDIO_PHRASES.
 *
 * Usage:
 *   node scripts/clean_audio.js
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AUDIO_PHRASES } from '../src/data/audioMap.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUDIO_DIR = path.resolve(__dirname, '..', 'public', 'assets', 'audio');

if (!fs.existsSync(AUDIO_DIR)) {
  console.log('No public/assets/audio directory found. Nothing to clean.');
  process.exit(0);
}

const validFiles = new Set(AUDIO_PHRASES.map((p) => path.basename(p.file)));
const existing = fs.readdirSync(AUDIO_DIR).filter((f) => f.endsWith('.mp3'));

let removed = 0;
for (const file of existing) {
  if (!validFiles.has(file)) {
    fs.unlinkSync(path.join(AUDIO_DIR, file));
    console.log(`Removed orphaned audio file: ${file}`);
    removed++;
  }
}

console.log(`Cleanup complete. Removed ${removed} orphaned file(s).`);
