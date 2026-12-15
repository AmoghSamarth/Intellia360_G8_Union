/**
 * Converts mathematical set notation in Grade 8 questions into natural,
 * educator-friendly spoken English for ElevenLabs TTS while keeping
 * 1:1 parity with visible question content.
 */
export function formatMathForSpeech(rawText = '') {
  if (!rawText) return '';
  let text = String(rawText).trim();

  // Cardinality expressions like n(A ∪ B), n(A), n(B)
  text = text.replace(/\bn\(([^)]+)\)/g, 'the size of $1');

  // Empty set notations
  text = text.replace(/\{\s*\}/g, 'the empty set');
  text = text.replace(/Ø/g, 'the empty set');

  // Set notation operators
  text = text.replace(/∪/g, ' union ');
  text = text.replace(/∩/g, ' intersection ');
  text = text.replace(/⊆/g, ' is a subset of ');
  text = text.replace(/∉/g, ' is not in ');
  text = text.replace(/∈/g, ' is in ');
  text = text.replace(/≠/g, ' is not equal to ');
  text = text.replace(/≤/g, ' less than or equal to ');
  text = text.replace(/≥/g, ' greater than or equal to ');
  text = text.replace(/</g, ' less than ');
  text = text.replace(/>/g, ' greater than ');
  text = text.replace(/=/g, ' equals ');

  // Range braces like {1..10}
  text = text.replace(/\{(\d+)\.\.(\d+)\}/g, '$1 to $2');

  // Roster braces {2, 4, 6} vs descriptive braces {Prime numbers less than 10}
  text = text.replace(/\{([^}]+)\}/g, (_, inner) => {
    const cleaned = inner.trim();
    if (cleaned.includes(',')) {
      return `the set ${cleaned}`;
    }
    return cleaned;
  });

  // Clean up extra spaces and punctuation spacing
  text = text.replace(/\s+/g, ' ').replace(/\s+([,?.!])/g, '$1').trim();
  return text;
}
