import { PRACTICE_WORLDS } from '../data/practiceData.js';
import {
  dedupeSet,
  differenceSets,
  formatRoster,
  intersectSets,
  sortSetElements,
  unionSets,
} from './setOperations.js';

const NAMES = [
  'Maya', 'Liam', 'Zoe', 'Noah', 'Priya', 'Leo', 'Ava', 'Kai',
  'Chloe', 'Ethan', 'Elena', 'Lucas', 'Sam', 'Nora', 'Owen', 'Aria',
];

const CLUBS = [
  ['Coding', 'Robotics'],
  ['Drama', 'Band'],
  ['Chess', 'Debate'],
  ['Soccer', 'Track'],
  ['Art', 'Photography'],
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function sampleDistinct(pool, count) {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function shuffleWithCorrect(correctLabel, rawDistractors) {
  const unique = [];
  for (const d of rawDistractors) {
    if (d && d !== correctLabel && !unique.includes(d)) {
      unique.push(d);
    }
    if (unique.length === 3) break;
  }
  // Ensure 4 total choices even if edge case deduplicates
  let pad = 1;
  while (unique.length < 3) {
    const candidate = `{${pad}, ${pad + 10}}`;
    if (candidate !== correctLabel && !unique.includes(candidate)) unique.push(candidate);
    pad++;
  }
  const options = [correctLabel, ...unique];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return {
    options,
    correctIndex: options.indexOf(correctLabel),
  };
}

function buildNumberSets(maxVal = 18, sizeA = 3, sizeB = 3, overlapCount = 1) {
  const nums = Array.from({ length: maxVal }, (_, i) => i + 1);
  const chosen = sampleDistinct(nums, sizeA + sizeB - overlapCount + 2);
  const overlap = chosen.slice(0, overlapCount);
  const aOnly = chosen.slice(overlapCount, sizeA);
  const bOnly = chosen.slice(sizeA, sizeA + sizeB - overlapCount);
  const outside = chosen.slice(sizeA + sizeB - overlapCount);
  const setA = sortSetElements([...aOnly, ...overlap]);
  const setB = sortSetElements([...bOnly, ...overlap]);
  return { setA, setB, aOnly: sortSetElements(aOnly), bOnly: sortSetElements(bOnly), overlap: sortSetElements(overlap), outside: sortSetElements(outside) };
}

export const FIXED_PRACTICE_WORD_PAIRS = [
  ['MATH', 'TEAM'],
  ['STAR', 'ARTS'],
  ['CODE', 'NODE'],
  ['LINE', 'NINE'],
  ['PLUS', 'SUMS'],
];

export const FIXED_PRACTICE_QUESTIONS = [
  {
    id: 'practice_w1_well_defined',
    text: 'Which collection is a well-defined mathematical SET?',
  },
  {
    id: 'practice_w1_maths_set',
    text: 'How should the letters of the word "MATHS" be written correctly as a set?',
  },
  {
    id: 'practice_w1_empty_symbol',
    text: 'Which symbol represents an empty set (a set with zero elements)?',
  },
  {
    id: 'practice_w3_venn_outside',
    text: 'Inspect the Venn diagram below. Which element is NOT in A ∪ B?',
  },
  {
    id: 'practice_w3_venn_union',
    text: 'Look at the Venn diagram. Which set equals A ∪ B?',
  },
  ...FIXED_PRACTICE_WORD_PAIRS.map(([w1, w2]) => ({
    id: `practice_w7_${w1.toLowerCase()}_${w2.toLowerCase()}`,
    text: `Let A = {distinct letters in "${w1}"} and B = {distinct letters in "${w2}"}. Select ALL letters in A ∪ B.`,
  })),
  {
    id: 'practice_w10_factors_6',
    text: 'Set X = {factors of 6} and Set Y = {even numbers from 1 to 6}. Which statement about X ∪ Y is FALSE?',
  },
  {
    id: 'practice_w10_primes_evens',
    text: 'Let P = {prime numbers less than 10} and E = {positive even numbers less than 10}. How many elements are in P ∪ E?',
  },
  {
    id: 'practice_w10_mult_3_4',
    text: 'Let A = {multiples of 3 up to 12} and B = {multiples of 4 up to 12}. Select ALL elements in A ∪ B.',
  },
];

/**
 * World 1: Set meaning, roster notation, ∈ / ∉
 */
function makeWorld1Question() {
  if (Math.random() < 0.7) {
    const nums = sortSetElements(sampleDistinct(Array.from({ length: 18 }, (_, i) => i + 1), 7));
    const setS = sortSetElements(nums.slice(0, 4));
    const outs = nums.slice(4);
    const inEl = pick(setS);
    const out1 = outs[0];
    const out2 = outs[1];
    const out3 = outs[2];

    const askNot = Math.random() < 0.45;
    if (askNot) {
      const correct = `${out1} ∉ S`;
      const { options, correctIndex } = shuffleWithCorrect(correct, [
        `${inEl} ∉ S`,
        `${out2} ∈ S`,
        `${out3} ∈ S`,
      ]);
      return {
        format: 'mcq',
        tag: 'SET & MEMBERSHIP',
        prompt: `Given Set S = ${formatRoster(setS)}, which membership statement is TRUE?`,
        hint: '∈ means "is inside the set", while ∉ means "is NOT inside the set".',
        hints: [
          '∈ means "is inside the set", while ∉ means "is NOT inside the set".',
          'Scan every number inside the curly braces of S to verify which statement has the right symbol.',
        ],
        options,
        correctIndex,
        explanation: `${out1} is not in ${formatRoster(setS)}, so ${out1} ∉ S is true.`,
      };
    }

    const correct = `${inEl} ∈ S`;
    const { options, correctIndex } = shuffleWithCorrect(correct, [
      `${out1} ∈ S`,
      `${inEl} ∉ S`,
      `${out2} ∈ S`,
    ]);
    return {
      format: 'mcq',
      tag: 'SET & MEMBERSHIP',
      prompt: `Given Set S = ${formatRoster(setS)}, which statement is TRUE?`,
      hint: 'Check which number actually sits inside the curly braces of S.',
      hints: [
        'Check which number actually sits inside the curly braces of S.',
        'If a number appears in S, use ∈. If it is missing from S, use ∉.',
      ],
      options,
      correctIndex,
      explanation: `${inEl} is listed inside S = ${formatRoster(setS)}, so ${inEl} ∈ S is true.`,
    };
  }

  const bank = [
    {
      prompt: 'Which collection is a well-defined mathematical SET?',
      correct: 'Odd numbers between 2 and 10',
      distractors: ['Best movies of the year', 'Hardest math questions', 'Popular school lunches'],
      explanation: 'Odd numbers between 2 and 10 are clearly defined: {3, 5, 7, 9}. Opinions like "best" or "popular" are not well-defined.',
    },
    {
      prompt: 'How should the letters of the word "MATHS" be written correctly as a set?',
      correct: '{A, H, M, S, T}',
      distractors: ['(M, A, T, H, S)', '{M, A, T, H, S, M}', 'M + A + T + H + S'],
      explanation: 'Sets use curly braces { } and list each distinct element only once.',
    },
    {
      prompt: 'Which symbol represents an empty set (a set with zero elements)?',
      correct: 'Ø',
      distractors: ['{0}', '∈', '∪'],
      explanation: 'Ø (or { }) represents the empty set. Note that {0} has 1 element (the number 0), so it is not empty.',
    },
  ];
  const item = pick(bank);
  const { options, correctIndex } = shuffleWithCorrect(item.correct, item.distractors);
  return {
    format: 'mcq',
    tag: 'SET & MEMBERSHIP',
    prompt: item.prompt,
    hint: 'A set must have clear rules, curly braces { }, and no duplicate items.',
    hints: [
      'A set must have clear rules, curly braces { }, and no duplicate items.',
      'Reject vague opinion lists, parentheses instead of curly braces, or repeated elements.',
    ],
    options,
    correctIndex,
    explanation: item.explanation,
  };
}

/**
 * World 2: Basic Union A ∪ B (MCQ + multi_select)
 */
function makeWorld2Question() {
  const { setA, setB, overlap } = buildNumberSets(14, 3, 3, randInt(1, 2));
  const union = unionSets(setA, setB);

  if (Math.random() < 0.35) {
    const decoy = Array.from({ length: 16 }, (_, i) => i + 1).find((n) => !union.includes(n)) || 16;
    const choices = sortSetElements([...union, decoy]).map(String);
    return {
      format: 'multi_select',
      tag: 'UNION ROSTER',
      prompt: `Let A = ${formatRoster(setA)} and B = ${formatRoster(setB)}. Select ALL elements that belong in A ∪ B.`,
      hint: 'Pick every number that appears in A, in B, or in both—skip numbers outside both sets.',
      hints: [
        'Pick every number that appears in A, in B, or in both—skip numbers outside both sets.',
        'Start by selecting every element from Set A, then add any new elements from Set B.',
      ],
      choices,
      correctElements: union.map(String),
      explanation: `Combining all distinct elements from A and B gives A ∪ B = ${formatRoster(union)}.`,
    };
  }

  const correct = formatRoster(union);
  const dupString = `{${[...setA, ...setB].sort((x, y) => x - y).join(', ')}}`;
  const interString = formatRoster(overlap);
  const aOnlyString = formatRoster(differenceSets(setA, setB));
  const { options, correctIndex } = shuffleWithCorrect(correct, [
    dupString,
    interString,
    aOnlyString === correct ? formatRoster([...union, 99]) : aOnlyString,
  ]);

  return {
    format: 'mcq',
    tag: 'UNION ROSTER',
    prompt: `Let A = ${formatRoster(setA)} and B = ${formatRoster(setB)}. What is A ∪ B?`,
    hint: 'Include every element from A and B, but write shared elements only once!',
    hints: [
      'Include every element from A and B, but write shared elements only once!',
      'Watch out for options that repeat overlapping numbers or list only the overlap.',
    ],
    options,
    correctIndex,
    explanation: `A ∪ B combines all elements of A and B with duplicates removed: ${correct}.`,
  };
}

/**
 * World 3: Reading Venn Diagrams for A ∪ B
 */
function makeWorld3Question() {
  const { aOnly, overlap, bOnly, outside, setA, setB } = buildNumberSets(15, 3, 3, 1);
  const union = unionSets(setA, setB);

  const askOutside = Math.random() < 0.3;
  if (askOutside) {
    const outEl = outside[0];
    const correct = String(outEl);
    const distractors = [String(aOnly[0]), String(overlap[0]), String(bOnly[0])];
    const { options, correctIndex } = shuffleWithCorrect(correct, distractors);
    return {
      format: 'venn_pick',
      tag: 'VENN UNION',
      prompt: 'Inspect the Venn diagram below. Which element is NOT in A ∪ B?',
      hint: 'Elements inside either circle belong to A ∪ B. Look outside both circles!',
      hints: [
        'Elements inside either circle belong to A ∪ B. Look outside both circles!',
        'Check the bottom-right Outside label in the universe box.',
      ],
      diagramData: { mode: 'overlapping', aOnly, overlap, bOnly, outside },
      options,
      correctIndex,
      explanation: `${outEl} sits outside both Circle A and Circle B, so ${outEl} ∉ (A ∪ B).`,
    };
  }

  const correct = formatRoster(union);
  const noOverlap = formatRoster(sortSetElements([...aOnly, ...bOnly]));
  const withOutside = formatRoster(sortSetElements([...union, outside[0]]));
  const overlapOnly = formatRoster(overlap);
  const { options, correctIndex } = shuffleWithCorrect(correct, [
    noOverlap,
    withOutside,
    overlapOnly,
  ]);

  return {
    format: 'venn_pick',
    tag: 'VENN UNION',
    prompt: 'Look at the Venn diagram. Which set equals A ∪ B?',
    hint: 'Include every element inside Circle A, the middle overlap, and Circle B—ignore the outside box.',
    hints: [
      'Include every element inside Circle A, the middle overlap, and Circle B—ignore the outside box.',
      'Do not leave out the middle overlapping element—it belongs in A ∪ B too!',
    ],
    diagramData: { mode: 'overlapping', aOnly, overlap, bOnly, outside },
    options,
    correctIndex,
    explanation: `A ∪ B collects all elements inside Circle A or Circle B (including the middle overlap ${formatRoster(overlap)}): ${correct}.`,
  };
}

/**
 * World 4: Cardinality & Double-Counting Prevention
 */
function makeWorld4Question() {
  const [club1, club2] = pick(CLUBS);
  const nA = randInt(9, 18);
  const nB = randInt(8, 16);
  const overlap = randInt(2, Math.min(nA, nB) - 2);
  const nUnion = nA + nB - overlap;

  if (Math.random() < 0.5) {
    return {
      format: 'numeric_input',
      tag: 'NO DOUBLE-COUNT',
      prompt: `${nA} students joined ${club1} (Set A), ${nB} joined ${club2} (Set B), and ${overlap} joined BOTH. How many unique students are in A ∪ B?`,
      hint: 'Students in both sets were counted twice when adding A and B.',
      hints: [
        'Students in both sets were counted twice when adding A and B.',
        'Use the formula: n(A ∪ B) equals n(A) plus n(B) minus the shared overlap.',
      ],
      diagramData: { mode: 'counts', labelA: club1, labelB: club2, aOnlyCount: nA - overlap, overlapCount: overlap, bOnlyCount: nB - overlap },
      correctValue: nUnion,
      explanation: `n(A ∪ B) = ${nA} + ${nB} - ${overlap} = ${nUnion} unique students.`,
    };
  }

  const correct = `${nUnion} students`;
  const { options, correctIndex } = shuffleWithCorrect(correct, [
    `${nA + nB} students`,
    `${nA + nB + overlap} students`,
    `${overlap} students`,
  ]);

  return {
    format: 'mcq',
    tag: 'NO DOUBLE-COUNT',
    prompt: `In a Grade 8 survey, ${nA} students enjoy ${club1}, ${nB} enjoy ${club2}, and ${overlap} enjoy both. How many students enjoy at least one of these?`,
    hint: 'Add both group counts first, then think about the overlapping students.',
    hints: [
      'Add both group counts first, then think about the overlapping students.',
      'Subtract the shared overlap once so nobody is counted twice.',
    ],
    diagramData: { mode: 'counts', labelA: club1, labelB: club2, aOnlyCount: nA - overlap, overlapCount: overlap, bOnlyCount: nB - overlap },
    options,
    correctIndex,
    explanation: `Add both counts and subtract the ${overlap} overlapping students once: ${nA} + ${nB} - ${overlap} = ${nUnion}.`,
  };
}

/**
 * World 5: Disjoint Sets & Subsets
 */
function makeWorld5Question() {
  if (Math.random() < 0.5) {
    // Subset case: P ⊆ Q => P ∪ Q = Q
    const pool = sortSetElements(sampleDistinct([2, 4, 6, 8, 10, 12, 14, 16, 18, 20], 5));
    const p = sortSetElements(pool.slice(0, 2));
    const q = pool;
    const correct = formatRoster(q);
    const { options, correctIndex } = shuffleWithCorrect(correct, [
      formatRoster(p),
      formatRoster(differenceSets(q, p)),
      'Ø',
    ]);
    return {
      format: 'mcq',
      tag: 'DISJOINT & SUBSET',
      prompt: `If P = ${formatRoster(p)} and Q = ${formatRoster(q)}, what is P ∪ Q?`,
      hint: 'Check whether every element of Set P is already inside Set Q.',
      hints: [
        'Check whether every element of Set P is already inside Set Q.',
        'When P is a subset of Q, uniting them adds no new elements beyond Q.',
      ],
      diagramData: { mode: 'subset', inner: p, outerOnly: differenceSets(q, p) },
      options,
      correctIndex,
      explanation: `Every element of P is already inside Q (P ⊆ Q), so P ∪ Q equals Q = ${correct}.`,
    };
  }

  // Disjoint case
  const nums = sampleDistinct([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 6);
  const setA = sortSetElements(nums.slice(0, 3));
  const setB = sortSetElements(nums.slice(3, 6));
  const union = unionSets(setA, setB);
  const correct = formatRoster(union);
  const { options, correctIndex } = shuffleWithCorrect(correct, [
    'Ø',
    formatRoster(setA),
    formatRoster(setB),
  ]);
  return {
    format: 'mcq',
    tag: 'DISJOINT & SUBSET',
    prompt: `Set A = ${formatRoster(setA)} and Set B = ${formatRoster(setB)} are disjoint sets. What is A ∪ B?`,
    hint: 'Disjoint sets have zero shared elements, but their union still combines both!',
    hints: [
      'Disjoint sets have zero shared elements, but their union still combines both!',
      'List every element from Set A together with every element from Set B.',
    ],
    diagramData: { mode: 'disjoint', aOnly: setA, bOnly: setB },
    options,
    correctIndex,
    explanation: `Disjoint sets share zero elements, so A ∪ B simply combines all elements from both: ${correct}.`,
  };
}

/**
 * World 6: Union Properties (Commutative, Idempotent, Identity Ø)
 */
function makeWorld6Question() {
  const { setA, setB } = buildNumberSets(12, 3, 3, 1);
  const variant = randInt(1, 3);

  if (variant === 1) {
    const correct = formatRoster(setA);
    const { options, correctIndex } = shuffleWithCorrect(correct, [
      'Ø',
      '{0}',
      formatRoster([...setA, 0]),
    ]);
    return {
      format: 'mcq',
      tag: 'UNION LAWS',
      prompt: `For Set M = ${formatRoster(setA)}, what is M ∪ Ø?`,
      hint: 'Think about what happens when you combine a set with an empty clipboard Ø.',
      hints: [
        'Think about what happens when you combine a set with an empty clipboard Ø.',
        'By the identity rule, M ∪ Ø always equals M.',
      ],
      options,
      correctIndex,
      explanation: `Combining any set with the empty set Ø adds zero new elements, so M ∪ Ø = ${correct}.`,
    };
  }

  if (variant === 2) {
    const correct = formatRoster(setA);
    const doubled = `{${[...setA, ...setA].sort((a, b) => a - b).join(', ')}}`;
    const { options, correctIndex } = shuffleWithCorrect(correct, [
      doubled,
      'Ø',
      formatRoster(setA.map((x) => x * 2)),
    ]);
    return {
      format: 'mcq',
      tag: 'UNION LAWS',
      prompt: `For Set A = ${formatRoster(setA)}, what is A ∪ A?`,
      hint: 'Remember: sets never list duplicate elements.',
      hints: [
        'Remember: sets never list duplicate elements.',
        'Merging a set with itself keeps the exact same elements: A ∪ A = A.',
      ],
      options,
      correctIndex,
      explanation: `By the idempotent property, merging a set with itself keeps the exact same distinct elements: A ∪ A = ${correct}.`,
    };
  }

  const union = unionSets(setA, setB);
  const correct = 'A ∪ B = B ∪ A';
  const { options, correctIndex } = shuffleWithCorrect(correct, [
    'A ∪ B ≠ B ∪ A',
    'A ∪ Ø = Ø',
    `A ∪ A = Ø`,
  ]);
  return {
    format: 'mcq',
    tag: 'UNION LAWS',
    prompt: `Given A = ${formatRoster(setA)} and B = ${formatRoster(setB)}, which statement is ALWAYS true?`,
    hint: 'Does swapping the order of A and B change which elements belong in their union?',
    hints: [
      'Does swapping the order of A and B change which elements belong in their union?',
      'Union is commutative, so A ∪ B always equals B ∪ A.',
    ],
    options,
    correctIndex,
    explanation: `Union is commutative: switching the order of A and B still produces ${formatRoster(union)}, so A ∪ B = B ∪ A.`,
  };
}

/**
 * World 7: Mixed Symbols & Word-Letter Multi-Select
 */
function makeWorld7Question() {
  const wordPairs = FIXED_PRACTICE_WORD_PAIRS;
  if (Math.random() < 0.5) {
    const [w1, w2] = pick(wordPairs);
    const setA = sortSetElements(dedupeSet(w1.split('')));
    const setB = sortSetElements(dedupeSet(w2.split('')));
    const union = unionSets(setA, setB);
    const extraLetter = ['X', 'Z', 'Q', 'K'].find((l) => !union.includes(l)) || 'Z';
    const choices = sortSetElements([...union, extraLetter]);

    return {
      format: 'multi_select',
      tag: 'UNION ROSTER',
      prompt: `Let A = {distinct letters in "${w1}"} and B = {distinct letters in "${w2}"}. Select ALL letters in A ∪ B.`,
      hint: 'Break both words into distinct letters first, then select every letter appearing in either word.',
      hints: [
        'Break both words into distinct letters first, then select every letter appearing in either word.',
        'Ignore any decoy letter that does not appear in either word.',
      ],
      choices,
      correctElements: union,
      explanation: `A = ${formatRoster(setA)} and B = ${formatRoster(setB)}, so A ∪ B = ${formatRoster(union)}.`,
    };
  }

  const { setA, setB } = buildNumberSets(16, 3, 3, 1);
  const union = unionSets(setA, setB);
  const outNum = Array.from({ length: 18 }, (_, i) => i + 1).find((n) => !union.includes(n)) || 18;
  const inNum = pick(union);
  const correct = `${inNum} ∈ (A ∪ B)`;
  const { options, correctIndex } = shuffleWithCorrect(correct, [
    `${outNum} ∈ (A ∪ B)`,
    `${inNum} ∉ (A ∪ B)`,
    `A ∪ B = Ø`,
  ]);

  return {
    format: 'mcq',
    tag: 'SET & MEMBERSHIP',
    prompt: `If A = ${formatRoster(setA)} and B = ${formatRoster(setB)}, which statement is TRUE?`,
    hint: 'Find A ∪ B first, then test which number is inside that combined set.',
    hints: [
      'Find A ∪ B first, then test which number is inside that combined set.',
      'Use ∈ for an element inside A ∪ B and check carefully against numbers outside both sets.',
    ],
    options,
    correctIndex,
    explanation: `Since A ∪ B = ${formatRoster(union)}, ${inNum} belongs to A ∪ B while ${outNum} does not.`,
  };
}

/**
 * World 8 (Timed): Reverse-finding Set B or overlap count
 */
function makeWorld8Question() {
  const { setA, setB } = buildNumberSets(16, 3, 2, 0); // strictly disjoint
  const union = unionSets(setA, setB);

  if (Math.random() < 0.45) {
    const overlap = randInt(2, 5);
    const nA = randInt(7, 14);
    const nB = randInt(6, 13);
    const nUnion = nA + nB - overlap;
    return {
      format: 'numeric_input',
      tag: 'REVERSE SET',
      prompt: `A union A ∪ B has ${nUnion} elements. Set A has ${nA} elements and Set B has ${nB} elements. How many elements are shared in the overlap?`,
      hint: 'Compare the total n(A) + n(B) with the true union size n(A ∪ B).',
      hints: [
        'Compare the total n(A) + n(B) with the true union size n(A ∪ B).',
        'Shared overlap equals n(A) plus n(B) minus n(A ∪ B).',
      ],
      correctValue: overlap,
      explanation: `Shared overlap = n(A) + n(B) - n(A ∪ B) = ${nA} + ${nB} - ${nUnion} = ${overlap}.`,
    };
  }

  const correct = formatRoster(setB);
  const { options, correctIndex } = shuffleWithCorrect(correct, [
    formatRoster(setA),
    formatRoster(union),
    formatRoster(sortSetElements([...setB, setA[0]])),
  ]);

  return {
    format: 'mcq',
    tag: 'REVERSE SET',
    prompt: `A = ${formatRoster(setA)}, A ∪ B = ${formatRoster(union)}, and A and B are disjoint. What is Set B?`,
    hint: 'Since A and B are disjoint, B shares zero elements with A.',
    hints: [
      'Since A and B are disjoint, B shares zero elements with A.',
      'Keep only the elements in A ∪ B that are NOT already in Set A.',
    ],
    options,
    correctIndex,
    explanation: `Because A and B share no elements, Set B contains only the elements of A ∪ B that are not in A: ${correct}.`,
  };
}

/**
 * World 9 (Timed): Grade 8 Real-World Word Problems
 */
function makeWorld9Question() {
  const people = sampleDistinct(NAMES, 6);
  const setA = sortSetElements(people.slice(0, 3));
  const setB = sortSetElements([people[1], people[3], people[4]]);
  const union = unionSets(setA, setB);
  const [c1, c2] = pick(CLUBS);

  if (Math.random() < 0.45) {
    const aCount = randInt(10, 20);
    const bCount = randInt(10, 20);
    const both = randInt(3, 8);
    const total = aCount + bCount - both;
    return {
      format: 'numeric_input',
      tag: 'REAL-WORLD UNION',
      prompt: `For a field trip, ${aCount} students signed up for the Science Museum, ${bCount} for the Planetarium, and ${both} for both. How many unique seats are needed for everyone going to at least one venue?`,
      hint: 'Students signed up for both trips only need one seat each!',
      hints: [
        'Students signed up for both trips only need one seat each!',
        'Add both trip sign-ups, then subtract the students attending both once.',
      ],
      correctValue: total,
      explanation: `Unique students = ${aCount} + ${bCount} - ${both} = ${total}.`,
    };
  }

  const correct = formatRoster(union);
  const dup = `{${[...setA, ...setB].sort().join(', ')}}`;
  const { options, correctIndex } = shuffleWithCorrect(correct, [
    dup,
    formatRoster(intersectSets(setA, setB)),
    formatRoster([people[0], people[2], people[3], people[4]]),
  ]);

  return {
    format: 'mcq',
    tag: 'REAL-WORLD UNION',
    prompt: `${c1} roster = ${formatRoster(setA)} and ${c2} roster = ${formatRoster(setB)}. What is the combined pass list (${c1} ∪ ${c2})?`,
    hint: 'Combine all names from both club rosters without listing anyone twice.',
    hints: [
      'Combine all names from both club rosters without listing anyone twice.',
      'Find the repeated name in both rosters and ensure it appears only once.',
    ],
    options,
    correctIndex,
    explanation: `Every student in ${c1}, ${c2}, or both appears once: ${correct}.`,
  };
}

/**
 * World 10 (Boss Battle): Multi-step rule synthesis
 */
function makeWorld10Question() {
  const scenarios = [
    () => {
      const X = [1, 2, 3, 6]; // factors of 6
      const Y = [2, 4, 6];    // even numbers 1..6
      const U = unionSets(X, Y); // [1, 2, 3, 4, 6]
      const correct = 'X ∪ Y has 6 elements';
      const { options, correctIndex } = shuffleWithCorrect(correct, [
        '4 ∈ (X ∪ Y)',
        'X ∪ Y = Y ∪ X',
        '5 ∉ (X ∪ Y)',
      ]);
      return {
        format: 'mcq',
        tag: 'BOSS CHALLENGE',
        prompt: 'Set X = {factors of 6} and Set Y = {even numbers from 1 to 6}. Which statement about X ∪ Y is FALSE?',
        hint: 'First list the exact elements of Set X and Set Y, then form X ∪ Y.',
        hints: [
          'First list the exact elements of Set X and Set Y, then form X ∪ Y.',
          'Count the distinct elements in X ∪ Y—remember 2 and 6 appear in both sets!',
        ],
        options,
        correctIndex,
        explanation: `X = {1, 2, 3, 6} and Y = {2, 4, 6}, so X ∪ Y = ${formatRoster(U)}, which has 5 elements—not 6!`,
      };
    },
    () => {
      const P = [2, 3, 5, 7]; // primes < 10
      const E = [2, 4, 6, 8]; // positive evens < 10
      const U = unionSets(P, E); // [2, 3, 4, 5, 6, 7, 8] (7 elements)
      return {
        format: 'numeric_input',
        tag: 'BOSS CHALLENGE',
        prompt: 'Let P = {prime numbers less than 10} and E = {positive even numbers less than 10}. How many elements are in P ∪ E?',
        hint: 'Write out P and E separately first—remember 1 is not prime and 2 is both prime and even.',
        hints: [
          'Write out P and E separately first—remember 1 is not prime and 2 is both prime and even.',
          'Combine both sets and count the overlapping number 2 only once.',
        ],
        correctValue: U.length,
        explanation: `P = {2, 3, 5, 7} and E = {2, 4, 6, 8}. Combining them removes the shared 2: P ∪ E = {2, 3, 4, 5, 6, 7, 8} (7 elements).`,
      };
    },
    () => {
      const A = [3, 6, 9, 12]; // multiples of 3 <= 12
      const B = [4, 8, 12];    // multiples of 4 <= 12
      const U = unionSets(A, B); // [3, 4, 6, 8, 9, 12]
      const choices = ['3', '4', '6', '8', '9', '10', '12'];
      return {
        format: 'multi_select',
        tag: 'BOSS CHALLENGE',
        prompt: 'Let A = {multiples of 3 up to 12} and B = {multiples of 4 up to 12}. Select ALL elements in A ∪ B.',
        hint: 'List multiples of 3 up to 12 and multiples of 4 up to 12, then pick every number in either list.',
        hints: [
          'List multiples of 3 up to 12 and multiples of 4 up to 12, then pick every number in either list.',
          'Check carefully: 10 is neither a multiple of 3 nor a multiple of 4!',
        ],
        choices,
        correctElements: U.map(String),
        explanation: `A = {3, 6, 9, 12} and B = {4, 8, 12}. Their union is {3, 4, 6, 8, 9, 12}.`,
      };
    },
    () => {
      const nA = randInt(12, 20);
      const nB = randInt(10, 18);
      const overlap = randInt(4, 8);
      const nUnion = nA + nB - overlap;
      const roomCap = nUnion - 2;
      const correct = `No, they exceed capacity by 2`;
      const { options, correctIndex } = shuffleWithCorrect(correct, [
        `Yes, ${nUnion} fits inside ${roomCap}`,
        `Yes, because n(A ∪ B) = ${nA + nB}`,
        `No, they exceed capacity by ${overlap}`,
      ]);
      return {
        format: 'mcq',
        tag: 'BOSS CHALLENGE',
        prompt: `${nA} students are in Robotics, ${nB} in Coding, and ${overlap} in both. Can all unique students fit in a lab with ${roomCap} seats?`,
        hint: 'First calculate the true number of unique students using n(A) + n(B) - overlap.',
        hints: [
          'First calculate the true number of unique students using n(A) + n(B) - overlap.',
          'Compare that unique student count against the available lab seats.',
        ],
        options,
        correctIndex,
        explanation: `Unique students = ${nA} + ${nB} - ${overlap} = ${nUnion}, which is 2 more than the ${roomCap}-seat lab.`,
      };
    },
  ];
  return pick(scenarios)();
}

export function makeQuestion(worldIndex = 0) {
  const world = PRACTICE_WORLDS[worldIndex] || PRACTICE_WORLDS[0];
  let q;
  switch (worldIndex) {
    case 0: q = makeWorld1Question(); break;
    case 1: q = makeWorld2Question(); break;
    case 2: q = makeWorld3Question(); break;
    case 3: q = makeWorld4Question(); break;
    case 4: q = makeWorld5Question(); break;
    case 5: q = makeWorld6Question(); break;
    case 6: q = makeWorld7Question(); break;
    case 7: q = makeWorld8Question(); break;
    case 8: q = makeWorld9Question(); break;
    case 9:
    default: q = makeWorld10Question(); break;
  }
  return {
    world,
    ...q,
  };
}
