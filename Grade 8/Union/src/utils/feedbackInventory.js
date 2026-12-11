import {
  STATION_1_ACTIVITIES,
  STATION_2_ACTIVITIES,
  STATION_3_ACTIVITIES,
} from '../data/simulationData.js';
import { WONDER_QUESTIONS } from '../data/storyData.js';
import { formatMathForSpeech } from './ttsTextFormatter.js';

/**
 * Complete inventoried catalog of every student-facing feedback message,
 * explanation, encouragement, achievement, and completion message.
 *
 * Categories -> subfolders under public/assets/audio/feedback/:
 *   correct | incorrect | partial | explanations | encouragement | achievements | completion
 */

export const CORE_FEEDBACK_MESSAGES = {
  // Wonder
  wonder_correct: 'Great intuition! Let us see why.',
  wonder_wrong: 'Interesting guess! Think about how overlapping lists work.',

  // Practice & Boss Battle
  practice_correct: 'Correct! Great union reasoning!',
  practice_boss_hit: 'Boss hit! Awesome union mastery!',
  practice_wrong: 'Not quite! Check the explanation and keep going!',
  practice_timeout: "Time's up! Review the explanation carefully.",
  practice_out_of_hearts:
    'No worries! Review your union rules and try again to master this world!',
  practice_try_again: 'Give it another shot—check each set element carefully!',
  practice_streak_3: 'Three in a row! Awesome streak!',
  practice_streak_5: 'Five in a row! Unstoppable set mastery!',
  achievement_xp_milestone: 'XP milestone reached! Great momentum!',
  achievement_boss_victory: 'Boss Battle conquered! Union Quest master badge unlocked!',
  completion_world_completed: 'World cleared! Next world unlocked!',
  completion_station_done: 'Simulation station complete! Keep exploring!',

  // Reflect
  reflect_recap_correct: 'Correct! Great recall on union of sets!',
  reflect_recap_wrong:
    'Not quite — review the key takeaways on the left and try another choice!',
  reflect_done: 'Outstanding reflection! Lesson complete!',

  // Generic explanation fallback when offline
  explanation_generic_union:
    'Remember: A union B collects every distinct element in A, in B, or in both without listing shared elements twice.',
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
  sim3c_roster_partial:
    'Step 1 roster is right! Now complete Step 2 unique count and Step 3 capacity decision.',
  sim3c_wrong_kai: 'Kai is in neither Group A nor Group B—remove Kai from your roster.',
  sim3c_wrong_roster:
    'Step 1 check: make sure A ∪ B includes every student from Group A and Group B.',
  sim3c_wrong_double:
    'Careful! 8 counts Ben and Mia twice. Count how many unique names are in your A ∪ B roster!',
  sim3c_wrong_count: 'Step 2 check: enter the exact count of unique students in A ∪ B.',
  sim3c_wrong_limit: 'Step 3 check: compare 6 unique students against the 7-seat limit.',
};

export const FIXED_PRACTICE_EXPLANATIONS = [
  {
    id: 'explanation_practice_w1_well_defined',
    text: 'Odd numbers between 2 and 10 are clearly defined: {3, 5, 7, 9}. Opinions like "best" or "popular" are not well-defined.',
  },
  {
    id: 'explanation_practice_w1_maths_set',
    text: 'Sets use curly braces { } and list each distinct element only once.',
  },
  {
    id: 'explanation_practice_w1_empty_symbol',
    text: 'Ø (or { }) represents the empty set. Note that {0} has 1 element (the number 0), so it is not empty.',
  },
  {
    id: 'explanation_practice_w7_math_team',
    text: 'A = {A, H, M, T} and B = {A, E, M, T}, so A ∪ B = {A, E, H, M, T}.',
  },
  {
    id: 'explanation_practice_w7_star_arts',
    text: 'A = {A, R, S, T} and B = {A, R, S, T}, so A ∪ B = {A, R, S, T}.',
  },
  {
    id: 'explanation_practice_w7_code_node',
    text: 'A = {C, D, E, O} and B = {D, E, N, O}, so A ∪ B = {C, D, E, N, O}.',
  },
  {
    id: 'explanation_practice_w7_line_nine',
    text: 'A = {E, I, L, N} and B = {E, I, N}, so A ∪ B = {E, I, L, N}.',
  },
  {
    id: 'explanation_practice_w7_plus_sums',
    text: 'A = {L, P, S, U} and B = {M, S, U}, so A ∪ B = {L, M, P, S, U}.',
  },
  {
    id: 'explanation_practice_w10_factors_6',
    text: 'X = {1, 2, 3, 6} and Y = {2, 4, 6}, so X ∪ Y = {1, 2, 3, 4, 6}, which has 5 elements—not 6!',
  },
  {
    id: 'explanation_practice_w10_primes_evens',
    text: 'P = {2, 3, 5, 7} and E = {2, 4, 6, 8}. Combining them removes the shared 2: P ∪ E = {2, 3, 4, 5, 6, 7, 8} (7 elements).',
  },
  {
    id: 'explanation_practice_w10_mult_3_4',
    text: 'A = {3, 6, 9, 12} and B = {4, 8, 12}. Their union is {3, 4, 6, 8, 9, 12}.',
  },
];

function entry(id, category, subFolder, sourceComponent, text) {
  const cleanText = String(text).trim();
  const fileName = `${id}.mp3`;
  return {
    id,
    text: cleanText,
    ttsText: formatMathForSpeech(cleanText),
    category,
    subFolder,
    sourceComponent,
    fileName,
    filePath: `/assets/audio/feedback/${subFolder}/${fileName}`,
    status: 'pending',
  };
}

// Finite dynamic combinations for Activity 2A (1..10 misplaced) and Activity 3A (extra X/Z & missing 1..5)
const FINITE_2A_WRONG = Array.from({ length: 10 }, (_, idx) => {
  const n = idx + 1;
  return entry(
    `incorrect_sim_2a_misplaced_${String(n).padStart(2, '0')}`,
    'incorrect',
    'incorrect',
    'Station2Discovery',
    `${n} number(s) are in the wrong zone (highlighted red). Ask: even, multiple of 3, both, or neither?`
  );
});

const FINITE_3A_EXTRA = [
  ['x', 'X'],
  ['z', 'Z'],
  ['xz', 'X, Z'],
].map(([slug, label]) =>
  entry(
    `incorrect_sim_3a_extra_${slug}`,
    'incorrect',
    'incorrect',
    'Station3Challenge',
    `Careful! ${label} sit(s) in the outer Universe box outside both circles, so remove them from A ∪ B.`
  )
);

const FINITE_3A_MISSING = [1, 2, 3, 4, 5].map((n) =>
  entry(
    `incorrect_sim_3a_missing_${n}`,
    'incorrect',
    'incorrect',
    'Station3Challenge',
    `You are missing ${n} element(s) that sit inside Circle A, the overlap, or Circle B.`
  )
);

export const FEEDBACK_INVENTORY = [
  // 1. CORRECT FEEDBACK
  entry('correct_wonder', 'correct', 'correct', 'WonderPhase', CORE_FEEDBACK_MESSAGES.wonder_correct),
  entry('correct_union_answer', 'correct', 'correct', 'PracticePhase', CORE_FEEDBACK_MESSAGES.practice_correct),
  entry('correct_boss_hit', 'correct', 'correct', 'PracticePhase', CORE_FEEDBACK_MESSAGES.practice_boss_hit),
  entry('correct_reflect_recap', 'correct', 'correct', 'ReflectPhase', CORE_FEEDBACK_MESSAGES.reflect_recap_correct),
  entry('correct_sim_1a_complete', 'correct', 'correct', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1a_complete),
  entry('correct_sim_1b_merged', 'correct', 'correct', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1b_merged),
  entry('correct_sim_1c_all_done', 'correct', 'correct', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1c_all_done),
  entry('correct_sim_2a_complete', 'correct', 'correct', 'Station2Discovery', SIM_FEEDBACK_MESSAGES.sim2a_complete),
  entry('correct_sim_2b_complete', 'correct', 'correct', 'Station2Discovery', SIM_FEEDBACK_MESSAGES.sim2b_complete),
  entry('correct_sim_2c_complete', 'correct', 'correct', 'Station2Discovery', SIM_FEEDBACK_MESSAGES.sim2c_complete),
  entry('correct_sim_3a_complete', 'correct', 'correct', 'Station3Challenge', SIM_FEEDBACK_MESSAGES.sim3a_complete),
  entry('correct_sim_3b_complete', 'correct', 'correct', 'Station3Challenge', SIM_FEEDBACK_MESSAGES.sim3b_complete),
  entry('correct_sim_3c_complete', 'correct', 'correct', 'Station3Challenge', SIM_FEEDBACK_MESSAGES.sim3c_complete),

  // 2. INCORRECT FEEDBACK
  entry('incorrect_wonder', 'incorrect', 'incorrect', 'WonderPhase', CORE_FEEDBACK_MESSAGES.wonder_wrong),
  entry('incorrect_union_answer', 'incorrect', 'incorrect', 'PracticePhase', CORE_FEEDBACK_MESSAGES.practice_wrong),
  entry('incorrect_practice_timeout', 'incorrect', 'incorrect', 'PracticePhase', CORE_FEEDBACK_MESSAGES.practice_timeout),
  entry('incorrect_reflect_recap', 'incorrect', 'incorrect', 'ReflectPhase', CORE_FEEDBACK_MESSAGES.reflect_recap_wrong),
  entry('incorrect_sim_1a_dup_2', 'incorrect', 'incorrect', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1a_dup_2),
  entry('incorrect_sim_1a_reject_1', 'incorrect', 'incorrect', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1a_reject_1),
  entry('incorrect_sim_1a_reject_4', 'incorrect', 'incorrect', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1a_reject_4),
  entry('incorrect_sim_1a_reject_9', 'incorrect', 'incorrect', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1a_reject_9),
  entry('incorrect_sim_1c_outside', 'incorrect', 'incorrect', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1c_wrong_outside),
  entry('incorrect_sim_1c_missing', 'incorrect', 'incorrect', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1c_wrong_missing),
  entry('incorrect_sim_2a_incomplete', 'incorrect', 'incorrect', 'Station2Discovery', SIM_FEEDBACK_MESSAGES.sim2a_incomplete),
  ...FINITE_2A_WRONG,
  entry('incorrect_sim_2b_experiment', 'incorrect', 'incorrect', 'Station2Discovery', SIM_FEEDBACK_MESSAGES.sim2b_need_experiment),
  entry('incorrect_sim_2c_comm', 'incorrect', 'incorrect', 'Station2Discovery', SIM_FEEDBACK_MESSAGES.sim2c_wrong_comm),
  entry('incorrect_sim_2c_idemp', 'incorrect', 'incorrect', 'Station2Discovery', SIM_FEEDBACK_MESSAGES.sim2c_wrong_idemp),
  entry('incorrect_sim_2c_ident', 'incorrect', 'incorrect', 'Station2Discovery', SIM_FEEDBACK_MESSAGES.sim2c_wrong_ident),
  ...FINITE_3A_EXTRA,
  ...FINITE_3A_MISSING,
  entry('incorrect_sim_3b_disjoint', 'incorrect', 'incorrect', 'Station3Challenge', SIM_FEEDBACK_MESSAGES.sim3b_wrong_disjoint),
  entry('incorrect_sim_3b_outside', 'incorrect', 'incorrect', 'Station3Challenge', SIM_FEEDBACK_MESSAGES.sim3b_wrong_outside),
  entry('incorrect_sim_3b_missing', 'incorrect', 'incorrect', 'Station3Challenge', SIM_FEEDBACK_MESSAGES.sim3b_wrong_missing),
  entry('incorrect_sim_3c_kai', 'incorrect', 'incorrect', 'Station3Challenge', SIM_FEEDBACK_MESSAGES.sim3c_wrong_kai),
  entry('incorrect_sim_3c_roster', 'incorrect', 'incorrect', 'Station3Challenge', SIM_FEEDBACK_MESSAGES.sim3c_wrong_roster),
  entry('incorrect_sim_3c_double', 'incorrect', 'incorrect', 'Station3Challenge', SIM_FEEDBACK_MESSAGES.sim3c_wrong_double),
  entry('incorrect_sim_3c_count', 'incorrect', 'incorrect', 'Station3Challenge', SIM_FEEDBACK_MESSAGES.sim3c_wrong_count),
  entry('incorrect_sim_3c_limit', 'incorrect', 'incorrect', 'Station3Challenge', SIM_FEEDBACK_MESSAGES.sim3c_wrong_limit),

  // 3. PARTIAL FEEDBACK
  entry('partial_sim_1a_2', 'partial', 'partial', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1a_accept_2),
  entry('partial_sim_1a_3', 'partial', 'partial', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1a_accept_3),
  entry('partial_sim_1a_5', 'partial', 'partial', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1a_accept_5),
  entry('partial_sim_1a_7', 'partial', 'partial', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1a_accept_7),
  entry('partial_sim_1c_overlapping', 'partial', 'partial', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1c_ok_overlapping),
  entry('partial_sim_1c_disjoint', 'partial', 'partial', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1c_ok_disjoint),
  entry('partial_sim_1c_subset', 'partial', 'partial', 'Station1Explorer', SIM_FEEDBACK_MESSAGES.sim1c_ok_subset),
  entry('partial_sim_2c_1_of_3', 'partial', 'partial', 'Station2Discovery', SIM_FEEDBACK_MESSAGES.sim2c_step_1),
  entry('partial_sim_2c_2_of_3', 'partial', 'partial', 'Station2Discovery', SIM_FEEDBACK_MESSAGES.sim2c_step_2),
  entry('partial_sim_3c_roster_done', 'partial', 'partial', 'Station3Challenge', SIM_FEEDBACK_MESSAGES.sim3c_roster_partial),

  // 4. EXPLANATIONS
  ...WONDER_QUESTIONS.map((q, idx) =>
    entry(`explanation_wonder_${idx + 1}`, 'explanation', 'explanations', 'WonderPhase', q.reflectionNote)
  ),
  ...FIXED_PRACTICE_EXPLANATIONS.map((ex) =>
    entry(ex.id, 'explanation', 'explanations', 'PracticePhase', ex.text)
  ),
  entry(
    'explanation_union_formula',
    'explanation',
    'explanations',
    'PracticePhase',
    CORE_FEEDBACK_MESSAGES.explanation_generic_union
  ),

  // 5. ENCOURAGEMENT & TRY-AGAIN
  entry('encouragement_out_of_hearts', 'encouragement', 'encouragement', 'PracticePhase', CORE_FEEDBACK_MESSAGES.practice_out_of_hearts),
  entry('try_again', 'encouragement', 'encouragement', 'PracticePhase', CORE_FEEDBACK_MESSAGES.practice_try_again),
  entry('encouragement_streak_3', 'encouragement', 'encouragement', 'PracticePhase', CORE_FEEDBACK_MESSAGES.practice_streak_3),
  entry('encouragement_streak_5', 'encouragement', 'encouragement', 'PracticePhase', CORE_FEEDBACK_MESSAGES.practice_streak_5),

  // 6. ACHIEVEMENTS & REWARDS
  entry('achievement_xp_milestone', 'achievement', 'achievements', 'PracticePhase', CORE_FEEDBACK_MESSAGES.achievement_xp_milestone),
  entry('boss_battle_success', 'achievement', 'achievements', 'PracticePhase', CORE_FEEDBACK_MESSAGES.achievement_boss_victory),

  // 7. COMPLETION
  entry('world_completed', 'completion', 'completion', 'PracticePhase', CORE_FEEDBACK_MESSAGES.completion_world_completed),
  entry('simulation_station_completed', 'completion', 'completion', 'SimulatePhase', CORE_FEEDBACK_MESSAGES.completion_station_done),
  entry('excellent_work', 'completion', 'completion', 'ReflectPhase', CORE_FEEDBACK_MESSAGES.reflect_done),
];

// Keep references to simulationData constants explicit for traceability
export const SIMULATION_HINT_SOURCES = {
  STATION_1_ACTIVITIES,
  STATION_2_ACTIVITIES,
  STATION_3_ACTIVITIES,
};
