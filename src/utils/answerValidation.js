import {
  areSetsEqual,
  dedupeSet,
  differenceSets,
  isElementOf,
  normalizeToken,
  unionSets,
} from './setOperations.js';

/**
 * Validates chip selection into a rule-defined set (Activity 1A).
 */
export function validateSetBuilderPick(value, currentSet, predicate) {
  if (isElementOf(value, currentSet)) {
    return { status: 'duplicate', accepted: false };
  }
  if (!predicate(value)) {
    return { status: 'invalid', accepted: false };
  }
  return { status: 'accepted', accepted: true };
}

/**
 * Expected Venn zones representing A ∪ B for each diagram mode (Activity 1C).
 */
export const EXPECTED_VENN_ZONES = {
  overlapping: ['a_only', 'overlap', 'b_only'],
  disjoint: ['a_only', 'b_only'],
  subset: ['a_inner', 'b_outer'],
};

export function validateVennZoneSelection(selectedZones = [], mode = 'overlapping') {
  const expected = EXPECTED_VENN_ZONES[mode] || [];
  const valid = areSetsEqual(selectedZones, expected);
  const includesOutside = selectedZones.includes('outside');
  return { valid, includesOutside, expected };
}

/**
 * Validates Venn element sorting for U, A, and B (Activity 2A).
 * Placements map: { [itemId]: 'a_only' | 'overlap' | 'b_only' | 'outside' }
 */
export function validateVennSorting(items, placements, inAPredicate, inBPredicate) {
  const misplacedIds = [];
  const aItems = [];
  const bItems = [];

  for (const item of items) {
    const zone = placements[item.id];
    const inA = inAPredicate(item.value);
    const inB = inBPredicate(item.value);

    let expectedZone = 'outside';
    if (inA && inB) expectedZone = 'overlap';
    else if (inA) expectedZone = 'a_only';
    else if (inB) expectedZone = 'b_only';

    if (zone !== expectedZone) {
      misplacedIds.push(item.id);
    }
    if (zone === 'a_only' || zone === 'overlap') aItems.push(item.value);
    if (zone === 'b_only' || zone === 'overlap') bItems.push(item.value);
  }

  const allPlaced = items.every((item) => Boolean(placements[item.id]));
  return {
    allPlaced,
    valid: allPlaced && misplacedIds.length === 0,
    misplacedIds,
    liveUnion: unionSets(aItems, bItems),
  };
}

/**
 * Validates exact set equality between student-selected elements and expected elements.
 */
export function validateSetChoice(selectedElements = [], expectedElements = []) {
  const selected = dedupeSet(selectedElements);
  const expected = dedupeSet(expectedElements);
  return {
    valid: areSetsEqual(selected, expected),
    missing: differenceSets(expected, selected),
    extra: differenceSets(selected, expected),
  };
}

/**
 * Validates numeric input without allowing empty/NaN submissions.
 */
export function validateNumericInput(rawValue, expectedValue) {
  const trimmed = normalizeToken(rawValue);
  if (trimmed === '') {
    return { valid: false, isEmpty: true, parsed: null };
  }
  const parsed = Number(trimmed);
  if (Number.isNaN(parsed)) {
    return { valid: false, isEmpty: false, parsed: null };
  }
  return {
    valid: parsed === Number(expectedValue),
    isEmpty: false,
    parsed,
  };
}

/**
 * Unified validator for PracticeQuiz question formats:
 * 'mcq' | 'venn_pick' | 'multi_select' | 'numeric_input'
 */
export function validatePracticeAnswer(question, response) {
  if (!question) return false;
  switch (question.format) {
    case 'multi_select':
      return validateSetChoice(response || [], question.correctElements || []).valid;
    case 'numeric_input':
      return validateNumericInput(response ?? '', question.correctValue).valid;
    case 'venn_pick':
    case 'mcq':
    default:
      return response === question.correctIndex;
  }
}
