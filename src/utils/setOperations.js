/**
 * Pure mathematical set operations for Grade 8 Union of Sets.
 * Ensures distinct elements, order-independent comparisons, and clean formatting.
 */

export function normalizeToken(value) {
  return String(value).trim();
}

export function sortSetElements(elements) {
  const arr = [...elements];
  const allNumbers = arr.length > 0 && arr.every((item) => item !== '' && !Number.isNaN(Number(item)));
  if (allNumbers) {
    return arr.sort((a, b) => Number(a) - Number(b));
  }
  return arr.sort((a, b) => String(a).localeCompare(String(b)));
}

export function dedupeSet(elements = []) {
  const seen = new Set();
  const result = [];
  for (const raw of elements) {
    const token = normalizeToken(raw);
    if (token !== '' && !seen.has(token)) {
      seen.add(token);
      result.push(raw);
    }
  }
  return result;
}

export function unionSets(setA = [], setB = []) {
  return sortSetElements(dedupeSet([...setA, ...setB]));
}

export function intersectSets(setA = [], setB = []) {
  const bTokens = new Set(dedupeSet(setB).map(normalizeToken));
  return sortSetElements(dedupeSet(setA).filter((item) => bTokens.has(normalizeToken(item))));
}

export function differenceSets(setA = [], setB = []) {
  const bTokens = new Set(dedupeSet(setB).map(normalizeToken));
  return sortSetElements(dedupeSet(setA).filter((item) => !bTokens.has(normalizeToken(item))));
}

export function isElementOf(element, setArr = []) {
  const target = normalizeToken(element);
  return dedupeSet(setArr).some((item) => normalizeToken(item) === target);
}

export function isSubsetOf(setA = [], setB = []) {
  const bTokens = new Set(dedupeSet(setB).map(normalizeToken));
  return dedupeSet(setA).every((item) => bTokens.has(normalizeToken(item)));
}

export function areDisjoint(setA = [], setB = []) {
  return intersectSets(setA, setB).length === 0;
}

export function areSetsEqual(setA = [], setB = []) {
  const aTokens = new Set(dedupeSet(setA).map(normalizeToken));
  const bTokens = new Set(dedupeSet(setB).map(normalizeToken));
  if (aTokens.size !== bTokens.size) return false;
  for (const token of aTokens) {
    if (!bTokens.has(token)) return false;
  }
  return true;
}

export function formatRoster(elements = [], emptySymbol = 'Ø') {
  const unique = sortSetElements(dedupeSet(elements));
  if (unique.length === 0) return emptySymbol;
  return `{${unique.join(', ')}}`;
}

export function isPrime(n) {
  const num = Number(n);
  if (!Number.isInteger(num) || num < 2) return false;
  for (let i = 2; i * i <= num; i++) {
    if (num % i === 0) return false;
  }
  return true;
}
