# Union Quest — Grade 8 Mathematics (Union of Sets)

An interactive Grade 8 Mathematics learning module for **Intellia360**, built with React 18, Vite 5, Tailwind CSS 3, Lucide React, and `canvas-confetti`. Students learn sets, membership ($\in, \notin$), union notation ($A \cup B$), Venn diagrams, double-count prevention, union properties, and real-world set reasoning through a structured six-phase journey.

## Learning Journey

1. **Intro (`IntroPhase`)** — Module overview, learning roadmap, and launchpad.
2. **01 Wonder (`WonderPhase`)** — Five real-world curiosity hooks with interactive predictions.
3. **02 Story (`StoryPhase`)** — Eight illustrated slides following Maya, Liam, and SetBot organizing the Apex School Tech Fest.
4. **03 Simulate (`SimulatePhase`)** — Three interactive stations × three activities (9 labs total):
   - **Station 1 (Concept Explorer):** Set Builder & Membership Scanner (drag/click), Union Merger Machine, Venn Diagram Region Illuminator.
   - **Station 2 (Discovery Lab):** Interactive Venn Sorter (drag/click), Double-Count Detector, Union Property Sandbox.
   - **Station 3 (Challenge Arena):** Roster Reconstruction Challenge, Reverse-Engineer Set B, Real-World Capacity Planner.
5. **04 Practice (`PracticePhase`)** — Ten progressive game worlds across **Guided Mode (W1–W3)**, **Independent Mode (W4–W7)**, **Timed Mode 25s (W8–W9)**, and **Boss Battle Mode (W10)**, mixing MCQ, Venn visual, multi-select, and numeric input formats with 3 hearts, streaks, XP, and 3-star unlocks.
6. **05 Reflect (`ReflectPhase`)** — Scoreboard, 5 quick recap checks, key takeaways, confidence check-in, written reflection, confetti, and celebration summary.

## Setup & Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## ElevenLabs Audio Pipeline (Questions & Answer Feedback)

- **Voice ID:** `Xb7hH8MSUJpSbSDYk0k2` (Alice)
- **Model:** `eleven_multilingual_v2`
- **No Browser Fallback:** The audio engine plays pre-generated `.mp3` assets from `public/assets/audio/questions/` (`src/utils/questionAudioMap.js`) and `public/assets/audio/feedback/` (`src/utils/feedbackAudioMap.js`), or calls the server-side `/api/tts` proxy for dynamically generated questions/explanations, skipping silently if unavailable.

To generate or refresh question and feedback audio locally:

1. Set `VITE_ELEVENLABS_API_KEY` inside `.env.local` (gitignored).
2. Run:

```bash
npm run audio:questions
npm run audio:feedback
npm run audio:generate
npm run audio:clean
```

For standalone production hosting alongside static `dist/`, you can also run `node scripts/tts_server.js` behind a `/api/tts` reverse proxy so `VITE_ELEVENLABS_API_KEY` remains strictly server-side.

## Project Structure

```text
public/
  favicon.svg
  assets/
    images/slide1.png ... slide8.png
    audio/                  # Optional pre-generated ElevenLabs .mp3 files
scripts/
  generate_audio.js
  clean_audio.js
src/
  components/
    TopNav.jsx
    VennDiagram.jsx
    shared/
    simulations/
  data/
    audioMap.js
    practiceData.js
    simulationData.js
    storyData.js
  stages/
    IntroPhase.jsx
    WonderPhase.jsx
    StoryPhase.jsx
    SimulatePhase.jsx
    PracticePhase.jsx
    ReflectPhase.jsx
  utils/
    answerValidation.js
    progressManager.js
    questionGenerator.js
    setOperations.js
  App.jsx
  audio.js
  index.css
  main.jsx
```
