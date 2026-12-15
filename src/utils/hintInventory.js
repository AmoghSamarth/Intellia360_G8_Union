import {
  STATION_1_ACTIVITIES,
  STATION_2_ACTIVITIES,
  STATION_3_ACTIVITIES,
} from '../data/simulationData.js';
import { WONDER_QUESTIONS } from '../data/storyData.js';
import { formatMathForSpeech } from './ttsTextFormatter.js';

/**
 * Complete inventoried catalog of EVERY hint across Simulation,
 * all 10 Practice Worlds (progressive Level 1 & Level 2), Boss Battle, Wonder, and Reflect.
 */

export const REFLECT_HINTS = [
  'Remember: the union symbol ∪ joins every distinct item from Set A, Set B, or both.',
  'Double-check that shared items appear only once and adding Ø never changes a set.',
];

function hintItem(id, subFolder, relatedId, scope, level, sourceComponent, text) {
  const cleanText = String(text).trim();
  const fileName = `${id}.mp3`;
  return {
    id,
    text: cleanText,
    ttsText: formatMathForSpeech(cleanText),
    relatedId,
    scope,
    subFolder,
    level,
    sourceComponent,
    fileName,
    filePath: `/assets/audio/hints/${subFolder}/${fileName}`,
    status: 'pending',
  };
}

export const HINT_INVENTORY = [
  // =========================================================================
  // 1. SIMULATION HINTS (9 Activities: Station 1, Station 2, Station 3)
  // =========================================================================
  hintItem('hint_sim_1a_primes', 'simulation', '1A', 'Station 1 · Activity 1A', 1, 'Station1Explorer', STATION_1_ACTIVITIES.act1A.hint),
  hintItem('hint_sim_1b_union_merger', 'simulation', '1B', 'Station 1 · Activity 1B', 1, 'Station1Explorer', STATION_1_ACTIVITIES.act1B.hint),
  hintItem('hint_sim_1c_venn_regions', 'simulation', '1C', 'Station 1 · Activity 1C', 1, 'Station1Explorer', STATION_1_ACTIVITIES.act1C.hint),
  hintItem('hint_sim_2a_venn_sorter', 'simulation', '2A', 'Station 2 · Activity 2A', 1, 'Station2Discovery', STATION_2_ACTIVITIES.act2A.hint),
  hintItem('hint_sim_2b_overlap_formula', 'simulation', '2B', 'Station 2 · Activity 2B', 1, 'Station2Discovery', STATION_2_ACTIVITIES.act2B.hint),
  hintItem('hint_sim_2c_union_laws', 'simulation', '2C', 'Station 2 · Activity 2C', 1, 'Station2Discovery', STATION_2_ACTIVITIES.act2C.hint),
  hintItem('hint_sim_3a_roster_from_venn', 'simulation', '3A', 'Station 3 · Activity 3A', 1, 'Station3Challenge', STATION_3_ACTIVITIES.act3A.hint),
  hintItem('hint_sim_3b_reverse_disjoint', 'simulation', '3B', 'Station 3 · Activity 3B', 1, 'Station3Challenge', STATION_3_ACTIVITIES.act3B.hint),
  hintItem('hint_sim_3c_capacity_planner', 'simulation', '3C', 'Station 3 · Activity 3C', 1, 'Station3Challenge', STATION_3_ACTIVITIES.act3C.hint),

  // =========================================================================
  // 2. PRACTICE WORLD 01 (Guided Mode — Set Meaning & Membership ∈ / ∉)
  // =========================================================================
  hintItem('hint_w01_membership_not_l1', 'practice/world_01', 'w1_membership_not', 'World 1', 1, 'PracticePhase', '∈ means "is inside the set", while ∉ means "is NOT inside the set".'),
  hintItem('hint_w01_membership_not_l2', 'practice/world_01', 'w1_membership_not', 'World 1', 2, 'PracticePhase', 'Scan every number inside the curly braces of S to verify which statement has the right symbol.'),
  hintItem('hint_w01_membership_in_l1', 'practice/world_01', 'w1_membership_in', 'World 1', 1, 'PracticePhase', 'Check which number actually sits inside the curly braces of S.'),
  hintItem('hint_w01_membership_in_l2', 'practice/world_01', 'w1_membership_in', 'World 1', 2, 'PracticePhase', 'If a number appears in S, use ∈. If it is missing from S, use ∉.'),
  hintItem('hint_w01_well_defined_l1', 'practice/world_01', 'w1_well_defined', 'World 1', 1, 'PracticePhase', 'A set must have clear rules, curly braces { }, and no duplicate items.'),
  hintItem('hint_w01_well_defined_l2', 'practice/world_01', 'w1_well_defined', 'World 1', 2, 'PracticePhase', 'Reject vague opinion lists, parentheses instead of curly braces, or repeated elements.'),

  // =========================================================================
  // 3. PRACTICE WORLD 02 (Guided Mode — Basic Union A ∪ B)
  // =========================================================================
  hintItem('hint_w02_multi_union_l1', 'practice/world_02', 'w2_multi', 'World 2', 1, 'PracticePhase', 'Pick every number that appears in A, in B, or in both—skip numbers outside both sets.'),
  hintItem('hint_w02_multi_union_l2', 'practice/world_02', 'w2_multi', 'World 2', 2, 'PracticePhase', 'Start by selecting every element from Set A, then add any new elements from Set B.'),
  hintItem('hint_w02_mcq_union_l1', 'practice/world_02', 'w2_mcq', 'World 2', 1, 'PracticePhase', 'Include every element from A and B, but write shared elements only once!'),
  hintItem('hint_w02_mcq_union_l2', 'practice/world_02', 'w2_mcq', 'World 2', 2, 'PracticePhase', 'Watch out for options that repeat overlapping numbers or list only the overlap.'),

  // =========================================================================
  // 4. PRACTICE WORLD 03 (Guided Mode — Venn Diagrams)
  // =========================================================================
  hintItem('hint_w03_venn_outside_l1', 'practice/world_03', 'w3_outside', 'World 3', 1, 'PracticePhase', 'Elements inside either circle belong to A ∪ B. Look outside both circles!'),
  hintItem('hint_w03_venn_outside_l2', 'practice/world_03', 'w3_outside', 'World 3', 2, 'PracticePhase', 'Check the bottom-right Outside label in the universe box.'),
  hintItem('hint_w03_venn_union_l1', 'practice/world_03', 'w3_union', 'World 3', 1, 'PracticePhase', 'Include every element inside Circle A, the middle overlap, and Circle B—ignore the outside box.'),
  hintItem('hint_w03_venn_union_l2', 'practice/world_03', 'w3_union', 'World 3', 2, 'PracticePhase', 'Do not leave out the middle overlapping element—it belongs in A ∪ B too!'),

  // =========================================================================
  // 5. PRACTICE WORLD 04 (Overlap & Cardinality)
  // =========================================================================
  hintItem('hint_w04_cardinality_num_l1', 'practice/world_04', 'w4_num', 'World 4', 1, 'PracticePhase', 'Students in both sets were counted twice when adding A and B.'),
  hintItem('hint_w04_cardinality_num_l2', 'practice/world_04', 'w4_num', 'World 4', 2, 'PracticePhase', 'Use the formula: n(A ∪ B) equals n(A) plus n(B) minus the shared overlap.'),
  hintItem('hint_w04_cardinality_mcq_l1', 'practice/world_04', 'w4_mcq', 'World 4', 1, 'PracticePhase', 'Add both group counts first, then think about the overlapping students.'),
  hintItem('hint_w04_cardinality_mcq_l2', 'practice/world_04', 'w4_mcq', 'World 4', 2, 'PracticePhase', 'Subtract the shared overlap once so nobody is counted twice.'),

  // =========================================================================
  // 6. PRACTICE WORLD 05 (Disjoint Sets & Subsets)
  // =========================================================================
  hintItem('hint_w05_subset_l1', 'practice/world_05', 'w5_subset', 'World 5', 1, 'PracticePhase', 'Check whether every element of Set P is already inside Set Q.'),
  hintItem('hint_w05_subset_l2', 'practice/world_05', 'w5_subset', 'World 5', 2, 'PracticePhase', 'When P is a subset of Q, uniting them adds no new elements beyond Q.'),
  hintItem('hint_w05_disjoint_l1', 'practice/world_05', 'w5_disjoint', 'World 5', 1, 'PracticePhase', 'Disjoint sets have zero shared elements, but their union still combines both!'),
  hintItem('hint_w05_disjoint_l2', 'practice/world_05', 'w5_disjoint', 'World 5', 2, 'PracticePhase', 'List every element from Set A together with every element from Set B.'),

  // =========================================================================
  // 7. PRACTICE WORLD 06 (Union Properties)
  // =========================================================================
  hintItem('hint_w06_identity_l1', 'practice/world_06', 'w6_identity', 'World 6', 1, 'PracticePhase', 'Think about what happens when you combine a set with an empty clipboard Ø.'),
  hintItem('hint_w06_identity_l2', 'practice/world_06', 'w6_identity', 'World 6', 2, 'PracticePhase', 'By the identity rule, M ∪ Ø always equals M.'),
  hintItem('hint_w06_idempotent_l1', 'practice/world_06', 'w6_idempotent', 'World 6', 1, 'PracticePhase', 'Remember: sets never list duplicate elements.'),
  hintItem('hint_w06_idempotent_l2', 'practice/world_06', 'w6_idempotent', 'World 6', 2, 'PracticePhase', 'Merging a set with itself keeps the exact same elements: A ∪ A = A.'),
  hintItem('hint_w06_commutative_l1', 'practice/world_06', 'w6_commutative', 'World 6', 1, 'PracticePhase', 'Does swapping the order of A and B change which elements belong in their union?'),
  hintItem('hint_w06_commutative_l2', 'practice/world_06', 'w6_commutative', 'World 6', 2, 'PracticePhase', 'Union is commutative, so A ∪ B always equals B ∪ A.'),

  // =========================================================================
  // 8. PRACTICE WORLD 07 (Symbol Citadel)
  // =========================================================================
  hintItem('hint_w07_letters_l1', 'practice/world_07', 'w7_letters', 'World 7', 1, 'PracticePhase', 'Break both words into distinct letters first, then select every letter appearing in either word.'),
  hintItem('hint_w07_letters_l2', 'practice/world_07', 'w7_letters', 'World 7', 2, 'PracticePhase', 'Ignore any decoy letter that does not appear in either word.'),
  hintItem('hint_w07_membership_l1', 'practice/world_07', 'w7_membership', 'World 7', 1, 'PracticePhase', 'Find A ∪ B first, then test which number is inside that combined set.'),
  hintItem('hint_w07_membership_l2', 'practice/world_07', 'w7_membership', 'World 7', 2, 'PracticePhase', 'Use ∈ for an element inside A ∪ B and check carefully against numbers outside both sets.'),

  // =========================================================================
  // 9. PRACTICE WORLD 08 (Timed Mode — Reverse Set B & Overlap)
  // =========================================================================
  hintItem('hint_w08_reverse_overlap_l1', 'practice/world_08', 'w8_overlap', 'World 8', 1, 'PracticePhase', 'Compare the total n(A) + n(B) with the true union size n(A ∪ B).'),
  hintItem('hint_w08_reverse_overlap_l2', 'practice/world_08', 'w8_overlap', 'World 8', 2, 'PracticePhase', 'Shared overlap equals n(A) plus n(B) minus n(A ∪ B).'),
  hintItem('hint_w08_reverse_disjoint_l1', 'practice/world_08', 'w8_disjoint', 'World 8', 1, 'PracticePhase', 'Since A and B are disjoint, B shares zero elements with A.'),
  hintItem('hint_w08_reverse_disjoint_l2', 'practice/world_08', 'w8_disjoint', 'World 8', 2, 'PracticePhase', 'Keep only the elements in A ∪ B that are NOT already in Set A.'),

  // =========================================================================
  // 10. PRACTICE WORLD 09 (Timed Mode — Real-World Word Problems)
  // =========================================================================
  hintItem('hint_w09_field_trip_l1', 'practice/world_09', 'w9_trip', 'World 9', 1, 'PracticePhase', 'Students signed up for both trips only need one seat each!'),
  hintItem('hint_w09_field_trip_l2', 'practice/world_09', 'w9_trip', 'World 9', 2, 'PracticePhase', 'Add both trip sign-ups, then subtract the students attending both once.'),
  hintItem('hint_w09_club_roster_l1', 'practice/world_09', 'w9_roster', 'World 9', 1, 'PracticePhase', 'Combine all names from both club rosters without listing anyone twice.'),
  hintItem('hint_w09_club_roster_l2', 'practice/world_09', 'w9_roster', 'World 9', 2, 'PracticePhase', 'Find the repeated name in both rosters and ensure it appears only once.'),

  // =========================================================================
  // 11. PRACTICE WORLD 10 & BOSS BATTLE
  // =========================================================================
  hintItem('hint_w10_factors_l1', 'practice/world_10', 'w10_factors', 'World 10', 1, 'PracticePhase', 'First list the exact elements of Set X and Set Y, then form X ∪ Y.'),
  hintItem('hint_w10_factors_l2', 'practice/world_10', 'w10_factors', 'World 10', 2, 'PracticePhase', 'Count the distinct elements in X ∪ Y—remember 2 and 6 appear in both sets!'),
  hintItem('hint_w10_primes_l1', 'practice/world_10', 'w10_primes', 'World 10', 1, 'PracticePhase', 'Write out P and E separately first—remember 1 is not prime and 2 is both prime and even.'),
  hintItem('hint_w10_primes_l2', 'practice/world_10', 'w10_primes', 'World 10', 2, 'PracticePhase', 'Combine both sets and count the overlapping number 2 only once.'),

  hintItem('hint_boss_multiples_l1', 'boss_battle', 'boss_mult', 'Boss Battle', 1, 'PracticePhase', 'List multiples of 3 up to 12 and multiples of 4 up to 12, then pick every number in either list.'),
  hintItem('hint_boss_multiples_l2', 'boss_battle', 'boss_mult', 'Boss Battle', 2, 'PracticePhase', 'Check carefully: 10 is neither a multiple of 3 nor a multiple of 4!'),
  hintItem('hint_boss_capacity_l1', 'boss_battle', 'boss_cap', 'Boss Battle', 1, 'PracticePhase', 'First calculate the true number of unique students using n(A) + n(B) - overlap.'),
  hintItem('hint_boss_capacity_l2', 'boss_battle', 'boss_cap', 'Boss Battle', 2, 'PracticePhase', 'Compare that unique student count against the available lab seats.'),

  // =========================================================================
  // 12. REFLECTION & WONDER HINTS
  // =========================================================================
  ...WONDER_QUESTIONS.map((q, idx) =>
    hintItem(`hint_wonder_${idx + 1}`, 'reflection', q.id, 'Wonder Phase', 1, 'WonderPhase', q.hint)
  ),
  hintItem('hint_reflect_level_1', 'reflection', 'reflect_recap', 'Reflect Phase', 1, 'ReflectPhase', REFLECT_HINTS[0]),
  hintItem('hint_reflect_level_2', 'reflection', 'reflect_recap', 'Reflect Phase', 2, 'ReflectPhase', REFLECT_HINTS[1]),
];
