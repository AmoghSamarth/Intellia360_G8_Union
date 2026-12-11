/**
 * Structured data for all 3 Simulation Stations × 3 Activities (9 total).
 */

export const STATION_META = [
  {
    id: 1,
    shortTitle: 'Station 1: Concept Explorer',
    subtitle: 'Sets, union & Venn regions',
    audioKey: 'sim_1',
  },
  {
    id: 2,
    shortTitle: 'Station 2: Discovery Lab',
    subtitle: 'Sort, overlap & union laws',
    audioKey: 'sim_2',
  },
  {
    id: 3,
    shortTitle: 'Station 3: Challenge Arena',
    subtitle: 'Build, reverse & solve',
    audioKey: 'sim_3',
  },
];

export const STATION_1_ACTIVITIES = {
  act1A: {
    id: '1A',
    title: 'Activity 1: Set Builder & Membership Scanner',
    desc: 'Select or drag the numbers that belong to Set A = {Prime numbers less than 10} into the curly-brace Set Box. Skip non-primes and duplicates!',
    hint: 'A prime number has exactly two distinct factors: 1 and itself. Check 1, 4, and 9 carefully!',
    candidates: [
      { id: 'c2', value: 2, label: '2' },
      { id: 'c1', value: 1, label: '1' },
      { id: 'c3', value: 3, label: '3' },
      { id: 'c4', value: 4, label: '4' },
      { id: 'c5', value: 5, label: '5' },
      { id: 'c2_dup', value: 2, label: '2' },
      { id: 'c7', value: 7, label: '7' },
      { id: 'c9', value: 9, label: '9' },
    ],
    expected: [2, 3, 5, 7],
  },
  act1B: {
    id: '1B',
    title: 'Activity 2: The Union Merger Machine',
    desc: 'Inspect Set A and Set B below. Click "Merge into A ∪ B" to combine both sets and watch shared elements fuse into one distinct entry!',
    hint: 'Every unique item from A or B enters A ∪ B, while overlapping items are kept only once.',
    presets: [
      {
        id: 'clubs',
        label: 'Clubs (Overlap)',
        nameA: 'Coding (A)',
        nameB: 'Robotics (B)',
        setA: ['Leo', 'Mia', 'Sam'],
        setB: ['Mia', 'Ava', 'Sam'],
      },
      {
        id: 'numbers',
        label: 'Numbers (Disjoint)',
        nameA: 'Odd (A)',
        nameB: 'Even (B)',
        setA: [1, 3, 5],
        setB: [2, 4, 6],
      },
      {
        id: 'badges',
        label: 'Colors (Subset)',
        nameA: 'Primary (A)',
        nameB: 'Awards (B)',
        setA: ['Red', 'Blue'],
        setB: ['Red', 'Blue', 'Gold'],
      },
    ],
  },
  act1C: {
    id: '1C',
    title: 'Activity 3: Venn Diagram Region Illuminator',
    desc: 'Switch between Overlapping, Disjoint, and Subset diagrams. Tap every region that belongs inside A ∪ B, then press "Verify Shading"!',
    hint: 'Ask yourself: if an element lands in this zone, is it in Circle A, Circle B, or both? If yes, shade it!',
    modes: [
      { id: 'overlapping', label: 'Overlapping Sets' },
      { id: 'disjoint', label: 'Disjoint Sets' },
      { id: 'subset', label: 'Subset (A ⊆ B)' },
    ],
  },
};

export const STATION_2_ACTIVITIES = {
  act2A: {
    id: '2A',
    title: 'Activity 1: Interactive Venn Sorter',
    desc: 'Given U = {1..10}, Set A = {Even numbers}, and Set B = {Multiples of 3}. Drag or tap each tile into the correct Venn region and watch A ∪ B build live!',
    hint: '6 is both even AND a multiple of 3—it goes in the center overlap! Odd non-multiples of 3 go Outside.',
    items: Array.from({ length: 10 }, (_, idx) => ({ id: `n${idx + 1}`, value: idx + 1 })),
  },
  act2B: {
    id: '2B',
    title: 'Activity 2: The Double-Count Detector',
    desc: 'Toggle students into or out of the middle Overlap between Drama (A) and Band (B). Compare Naive Sum vs. True Union Count, then lock in the counting rule!',
    hint: 'Compare Naive Add n(A) + n(B) with True Unique Count when 2 students sit in the overlap. How many times are overlapping students extra-counted?',
    aOnlyBase: ['Alex', 'Chloe'],
    bOnlyBase: ['Noah', 'Maya'],
    toggleableShared: ['Sam', 'Priya', 'Ken', 'Zoe'],
  },
  act2C: {
    id: '2C',
    title: 'Activity 3: Union Property Sandbox',
    desc: 'Use P = {2, 4}, Q = {4, 6}, and Ø = { }. Evaluate all three union pairs and verify whether the two sides are Always Equal (=) or Different (≠)!',
    hint: 'Sets only care WHICH distinct elements are inside—not listing order or repeated merges.',
    setP: [2, 4],
    setQ: [4, 6],
    tests: [
      { id: 'comm', label: 'Commutative', exprLeft: 'P ∪ Q', exprRight: 'Q ∪ P', leftVal: [2, 4, 6], rightVal: [2, 4, 6], equal: true },
      { id: 'idemp', label: 'Idempotent', exprLeft: 'P ∪ P', exprRight: 'P', leftVal: [2, 4], rightVal: [2, 4], equal: true },
      { id: 'ident', label: 'Identity (Ø)', exprLeft: 'P ∪ Ø', exprRight: 'P', leftVal: [2, 4], rightVal: [2, 4], equal: true },
    ],
  },
};

export const STATION_3_ACTIVITIES = {
  act3A: {
    id: '3A',
    title: 'Activity 1: Roster Reconstruction Challenge',
    desc: 'Study the Venn diagram of Club A and Club B. Select every element that belongs in A ∪ B (leave out elements in the outer Universe box!), then click Check Answer.',
    hint: 'Count items inside A only (2), Overlap (1), and B only (2). Your union needs 5 items total—ignore X and Z!',
    venn: {
      aOnly: ['M', 'A'],
      overlap: ['T'],
      bOnly: ['H', 'S'],
      outside: ['X', 'Z'],
    },
    bank: ['A', 'H', 'M', 'S', 'T', 'X', 'Z'],
    expected: ['A', 'H', 'M', 'S', 'T'],
  },
  act3B: {
    id: '3B',
    title: 'Activity 2: Reverse-Engineer Set B',
    desc: 'Given A = {2, 4, 6}, A ∪ B = {2, 4, 6, 8, 10}, and A and B are DISJOINT (zero shared elements). Select the exact elements that belong in Set B!',
    hint: 'Elements in A ∪ B that are NOT in A must come from B. Because they are disjoint, B contains zero elements from A.',
    setA: [2, 4, 6],
    unionAB: [2, 4, 6, 8, 10],
    candidates: [2, 4, 6, 8, 10, 12],
    expectedB: [8, 10],
  },
  act3C: {
    id: '3C',
    title: 'Activity 3: Real-World Union Capacity Planner',
    desc: 'A robotics workshop room holds at most 7 seats. Group A = {Ava, Ben, Eli, Mia} and Group B = {Ben, Mia, Leo, Zoe}. Build A ∪ B, count unique students, and decide if they fit!',
    hint: 'List all names from Group A first, then add only the NEW names from Group B (do not count Ben or Mia twice!).',
    groupA: ['Ava', 'Ben', 'Eli', 'Mia'],
    groupB: ['Ben', 'Mia', 'Leo', 'Zoe'],
    allCandidates: ['Ava', 'Ben', 'Eli', 'Leo', 'Mia', 'Zoe', 'Kai'],
    roomCapacity: 7,
    expectedRoster: ['Ava', 'Ben', 'Eli', 'Leo', 'Mia', 'Zoe'],
    expectedCount: 6,
    expectedDecision: 'fits',
  },
};
