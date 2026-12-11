import {
  STATION_1_ACTIVITIES,
  STATION_2_ACTIVITIES,
  STATION_3_ACTIVITIES,
} from './simulationData.js';
import { WONDER_QUESTIONS } from './storyData.js';

/**
 * Single source of truth for all fixed feedback, hint, explanation,
 * and encouragement strings across Wonder, Simulate, Practice, and Reflect.
 */

export const CORE_FEEDBACK_MESSAGES = {
  // Wonder
  wonder_correct: 'Great intuition! Let us see why.',
  wonder_wrong: 'Interesting guess! Think about how overlapping lists work.',

  // Practice
  practice_correct: 'Correct! Great union reasoning!',
  practice_boss_hit: 'Boss hit! Awesome union mastery!',
  practice_wrong: 'Not quite! Check the explanation and keep going!',
  practice_timeout: "Time's up! Review the explanation carefully.",
  practice_out_of_hearts:
    'No worries! Review your union rules and try again to master this world!',
  practice_streak: 'Awesome streak! Keep that set mastery rolling!',
  practice_world_unlocked: 'World cleared! Next world unlocked!',

  // Reflect
  reflect_recap_correct: 'Correct! Great recall on union of sets!',
  reflect_recap_wrong:
    'Not quite — review the key takeaways on the left and try another choice!',
  reflect_done: 'Outstanding reflection! Lesson complete!',
};

export const SIM_FEEDBACK_MESSAGES = {
  // Activity 1A
  sim1a_accept_2: '2 ∈ A — 2 is prime and less than 10!',
  sim1a_accept_3: '3 ∈ A — 3 is prime and less than 10!',
  sim1a_accept_5: '5 ∈ A — 5 is prime and less than 10!',
  sim1a_accept_7: '7 ∈ A — 7 is prime and less than 10!',
  sim1a_complete: 'Complete! A = {2, 3, 5, 7} — all prime numbers less than 10 collected!',
  sim1a_dup_2: '2 is already in Set A! Sets never list duplicate elements.',
  sim1a_reject_1: '1 ∉ A — 1 has only one factor, so 1 is not prime.',
  sim1a_reject_4: '4 ∉ A — 4 has more than two factors.',
  sim1a_reject_9: '9 ∉ A — 9 has more than two factors.',

  // Activity 1B
  sim1b_merged: 'Notice how shared members appear only once in A union B!',

  // Activity 1C
  sim1c_ok_overlapping: 'Spot on for overlapping! Try the remaining layout tabs.',
  sim1c_ok_disjoint: 'Spot on for disjoint! Try the remaining layout tabs.',
  sim1c_ok_subset: 'Spot on for subset! Try the remaining layout tabs.',
  sim1c_all_done:
    'All 3 Venn layouts mastered! Every region inside Circle A or Circle B belongs to A ∪ B!',
  sim1c_wrong_outside:
    'Not quite — elements in the Outside box are in neither A nor B, so unselect Outside!',
  sim1c_wrong_missing:
    'Almost! Make sure you shade EVERY region inside Circle A, Circle B, or both.',

  // Activity 2A
  sim2a_incomplete: 'Place all 10 numbers into a Venn region (or Outside) before checking!',
  sim2a_complete:
    'Perfect sort! A ∪ B = {2, 3, 4, 6, 8, 9, 10} (all numbers in A, B, or both).',

  // Activity 2B
  sim2b_need_experiment:
    'Toggle at least one student in the Overlap above first to observe how the meters change!',
  sim2b_complete: 'Discovery unlocked! Subtracting the overlap avoids double-counting!',

  // Activity 2C
  sim2c_wrong_comm:
    'Look at both trays for Commutative: {2, 4, 6} vs {2, 4, 6}. Do they contain the exact same elements?',
  sim2c_wrong_idemp:
    'Look at both trays for Idempotent: {2, 4} vs {2, 4}. Do they contain the exact same elements?',
  sim2c_wrong_ident:
    'Look at both trays for Identity (Ø): {2, 4} vs {2, 4}. Do they contain the exact same elements?',
  sim2c_step_1: '1 of 3 union laws verified! Test the remaining rules.',
  sim2c_step_2: '2 of 3 union laws verified! One more to go.',
  sim2c_complete:
    'All 3 union laws verified: Commutative (P ∪ Q = Q ∪ P), Idempotent (P ∪ P = P), and Identity (P ∪ Ø = P)!',

  // Activity 3A
  sim3a_complete:
    'Exact roster! A ∪ B = {A, H, M, S, T} — all elements inside Circle A or Circle B, with X and Z left outside!',

  // Activity 3B
  sim3b_complete: 'Spot on! Since A and B are disjoint, Set B = {8, 10}.',
  sim3b_wrong_disjoint:
    'Watch the constraint: A and B are DISJOINT, so B cannot share any elements from A = {2, 4, 6}!',
  sim3b_wrong_outside:
    '12 is not inside A ∪ B = {2, 4, 6, 8, 10}, so 12 cannot belong to Set B.',
  sim3b_wrong_missing:
    'Check which elements in A ∪ B = {2, 4, 6, 8, 10} are NOT already inside A = {2, 4, 6}.',

  // Activity 3C
  sim3c_complete:
    'Master planner! Ben and Mia appear in both groups, so A ∪ B has 6 unique students—everyone fits inside the 7-seat lab!',
  sim3c_wrong_kai: 'Kai is in neither Group A nor Group B—remove Kai from your roster.',
  sim3c_wrong_roster:
    'Step 1 check: make sure A ∪ B includes every student from Group A and Group B.',
  sim3c_wrong_double:
    'Careful! 8 counts Ben and Mia twice. Count how many unique names are in your A ∪ B roster!',
  sim3c_wrong_count: 'Step 2 check: enter the exact count of unique students in A ∪ B.',
  sim3c_wrong_limit: 'Step 3 check: compare 6 unique students against the 7-seat limit.',
};

export const FIXED_PRACTICE_HINTS = [
  '∈ means "is inside the set", while ∉ means "is NOT inside the set".',
  'Check which number actually sits inside the curly braces of S.',
  'A set must have clear rules, curly braces { }, and no duplicate items.',
  'Pick every number that appears in A, in B, or in both—skip numbers outside both sets.',
  'Include every element from A and B, but write shared elements only once!',
  'Elements inside either circle belong to A ∪ B. Look outside both circles!',
  'Include every element inside Circle A, the middle overlap, and Circle B—ignore the outside box.',
];

export const FIXED_PRACTICE_EXPLANATIONS = [
  'Odd numbers between 2 and 10 are clearly defined: {3, 5, 7, 9}. Opinions like "best" or "popular" are not well-defined.',
  'Sets use curly braces { } and list each distinct element only once.',
  'Ø (or { }) represents the empty set. Note that {0} has 1 element (the number 0), so it is not empty.',
  'A = {A, H, M, T} and B = {A, E, M, T}, so A ∪ B = {A, E, H, M, T}.',
  'A = {A, R, S, T} and B = {A, R, S, T}, so A ∪ B = {A, R, S, T}.',
  'A = {C, D, E, O} and B = {D, E, N, O}, so A ∪ B = {C, D, E, N, O}.',
  'A = {E, I, L, N} and B = {E, I, N}, so A ∪ B = {E, I, L, N}.',
  'A = {L, P, S, U} and B = {M, S, U}, so A ∪ B = {L, M, P, S, U}.',
  'X = {1, 2, 3, 6} and Y = {2, 4, 6}, so X ∪ Y = {1, 2, 3, 4, 6}, which has 5 elements—not 6!',
  'P = {2, 3, 5, 7} and E = {2, 4, 6, 8}. Combining them removes the shared 2: P ∪ E = {2, 3, 4, 5, 6, 7, 8} (7 elements).',
  'A = {3, 6, 9, 12} and B = {4, 8, 12}. Their union is {3, 4, 6, 8, 9, 12}.',
];

/**
 * Returns the complete, categorized list of all fixed feedback/hint/explanation/encouragement items.
 */
export function getAllFeedbackEntries() {
  const raw = [
    // --- CORRECT ---
    { category: 'correct', text: CORE_FEEDBACK_MESSAGES.wonder_correct },
    { category: 'correct', text: CORE_FEEDBACK_MESSAGES.practice_correct },
    { category: 'correct', text: CORE_FEEDBACK_MESSAGES.practice_boss_hit },
    { category: 'correct', text: CORE_FEEDBACK_MESSAGES.reflect_recap_correct },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim1a_accept_2 },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim1a_accept_3 },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim1a_accept_5 },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim1a_accept_7 },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim1a_complete },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim1b_merged },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim1c_ok_overlapping },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim1c_ok_disjoint },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim1c_ok_subset },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim1c_all_done },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim2a_complete },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim2b_complete },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim2c_step_1 },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim2c_step_2 },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim2c_complete },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim3a_complete },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim3b_complete },
    { category: 'correct', text: SIM_FEEDBACK_MESSAGES.sim3c_complete },

    // --- WRONG (INCORRECT) ---
    { category: 'wrong', text: CORE_FEEDBACK_MESSAGES.wonder_wrong },
    { category: 'wrong', text: CORE_FEEDBACK_MESSAGES.practice_wrong },
    { category: 'wrong', text: CORE_FEEDBACK_MESSAGES.practice_timeout },
    { category: 'wrong', text: CORE_FEEDBACK_MESSAGES.reflect_recap_wrong },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim1a_dup_2 },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim1a_reject_1 },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim1a_reject_4 },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim1a_reject_9 },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim1c_wrong_outside },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim1c_wrong_missing },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim2a_incomplete },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim2b_need_experiment },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim2c_wrong_comm },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim2c_wrong_idemp },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim2c_wrong_ident },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim3b_wrong_disjoint },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim3b_wrong_outside },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim3b_wrong_missing },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim3c_wrong_kai },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim3c_wrong_roster },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim3c_wrong_double },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim3c_wrong_count },
    { category: 'wrong', text: SIM_FEEDBACK_MESSAGES.sim3c_wrong_limit },

    // --- HINTS ---
    ...WONDER_QUESTIONS.map((q) => ({ category: 'hint', text: q.hint })),
    { category: 'hint', text: STATION_1_ACTIVITIES.act1A.hint },
    { category: 'hint', text: STATION_1_ACTIVITIES.act1B.hint },
    { category: 'hint', text: STATION_1_ACTIVITIES.act1C.hint },
    { category: 'hint', text: STATION_2_ACTIVITIES.act2A.hint },
    { category: 'hint', text: STATION_2_ACTIVITIES.act2B.hint },
    { category: 'hint', text: STATION_2_ACTIVITIES.act2C.hint },
    { category: 'hint', text: STATION_3_ACTIVITIES.act3A.hint },
    { category: 'hint', text: STATION_3_ACTIVITIES.act3B.hint },
    { category: 'hint', text: STATION_3_ACTIVITIES.act3C.hint },
    ...FIXED_PRACTICE_HINTS.map((text) => ({ category: 'hint', text })),

    // --- EXPLANATIONS ---
    ...WONDER_QUESTIONS.map((q) => ({ category: 'explanation', text: q.reflectionNote })),
    ...FIXED_PRACTICE_EXPLANATIONS.map((text) => ({ category: 'explanation', text })),

    // --- ENCOURAGEMENT ---
    { category: 'encouragement', text: CORE_FEEDBACK_MESSAGES.practice_out_of_hearts },
    { category: 'encouragement', text: CORE_FEEDBACK_MESSAGES.practice_streak },
    { category: 'encouragement', text: CORE_FEEDBACK_MESSAGES.practice_world_unlocked },
    { category: 'encouragement', text: CORE_FEEDBACK_MESSAGES.reflect_done },
  ];

  // Deduplicate identical text within same category/globally
  const seen = new Set();
  const counters = { correct: 0, wrong: 0, hint: 0, explanation: 0, encouragement: 0 };
  const unique = [];

  for (const item of raw) {
    const clean = item.text.trim();
    if (!clean || seen.has(`${item.category}::${clean}`)) continue;
    seen.add(`${item.category}::${clean}`);
    counters[item.category] += 1;
    const id = `${item.category}_${String(counters[item.category]).padStart(3, '0')}`;
    unique.push({
      id,
      category: item.category,
      text: clean,
      fileName: `${id}.mp3`,
    });
  }

  return unique;
}
