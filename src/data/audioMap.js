import { STORY_SLIDES, WONDER_QUESTIONS } from './storyData.js';

/**
 * Audio map pairing exact UI text (and normalized TTS text) to pre-generated static MP3 paths.
 * Generated/maintained alongside scripts/generate_audio.js.
 */
export const AUDIO_PHRASES = [
  ...WONDER_QUESTIONS.map((q) => ({
    key: q.id,
    text: q.question,
    ttsText: q.question,
    style: 'question',
    file: `/assets/audio/${q.id}.mp3`,
  })),
  ...STORY_SLIDES.map((s) => ({
    key: s.audioKey,
    text: s.body,
    ttsText: s.body
      .replace(/A ∪ B/g, 'A union B')
      .replace(/C ∪ D/g, 'C union D')
      .replace(/A ∪ A/g, 'A union A')
      .replace(/A ∪ Ø/g, 'A union the empty set')
      .replace(/B ∪ A/g, 'B union A')
      .replace(/C ⊆ D/g, 'C is a subset of D')
      .replace(/Noah ∈ A/g, 'Noah is in A')
      .replace(/Kai ∉ A/g, 'Kai is not in A')
      .replace(/Ø/g, 'the empty set'),
    style:
      s.id === 4 || s.id === 8
        ? 'celebration'
        : s.id === 2 || s.id === 5
          ? 'emphasis'
          : s.id === 7
            ? 'encouragement'
            : 'statement',
    file: `/assets/audio/${s.audioKey}.mp3`,
  })),
  {
    key: 'sim_1',
    text: 'Tap the numbers that belong to Set A = prime numbers less than 10. Watch how sets keep only distinct valid elements!',
    ttsText: 'Tap the numbers that belong to Set A equals prime numbers less than 10. Watch how sets keep only distinct valid elements!',
    style: 'encouragement',
    file: '/assets/audio/sim_1.mp3',
  },
  {
    key: 'sim_2',
    text: 'Place each number into the right Venn diagram region and observe how A union B collects everything inside the circles!',
    ttsText: 'Place each number into the right Venn diagram region and observe how A union B collects everything inside the circles!',
    style: 'statement',
    file: '/assets/audio/sim_2.mp3',
  },
  {
    key: 'sim_3',
    text: "Use what you've learned to construct unions, solve for missing sets, and tackle real-world challenges!",
    ttsText: "Use what you've learned to construct unions, solve for missing sets, and tackle real-world challenges!",
    style: 'question',
    file: '/assets/audio/sim_3.mp3',
  },
  {
    key: 'practice_correct',
    text: 'Correct! Great union reasoning!',
    ttsText: 'Correct! Great union reasoning!',
    style: 'celebration',
    file: '/assets/audio/practice_correct.mp3',
  },
  {
    key: 'practice_wrong',
    text: 'Not quite! Check the explanation and keep going!',
    ttsText: 'Not quite! Check the explanation and keep going!',
    style: 'encouragement',
    file: '/assets/audio/practice_wrong.mp3',
  },
  {
    key: 'reflect_1',
    text: "In your own words, explain to SetBot what A ∪ B means and give one real-world example where overlapping items shouldn't be counted twice!",
    ttsText: "In your own words, explain to SetBot what A union B means and give one real-world example where overlapping items shouldn't be counted twice!",
    style: 'thinking',
    file: '/assets/audio/reflect_1.mp3',
  },
  {
    key: 'reflect_done',
    text: 'Outstanding reflection! Lesson complete!',
    ttsText: 'Outstanding reflection! Lesson complete!',
    style: 'celebration',
    file: '/assets/audio/reflect_done.mp3',
  },
];

export const AUDIO_MAP = AUDIO_PHRASES.reduce((acc, entry) => {
  acc[entry.key] = entry;
  acc[entry.text] = entry;
  return acc;
}, {});
