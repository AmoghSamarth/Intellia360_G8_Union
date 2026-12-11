/**
 * Progression and reward calculation helpers matching Intellia360 game rules.
 */

export function calculateWorldStars(correctCount) {
  if (correctCount >= 8) return 3;
  if (correctCount >= 6) return 2;
  if (correctCount >= 4) return 1;
  return 0;
}

export function isWorldUnlocked(worldResults, worldIndex) {
  if (worldIndex === 0) return true;
  const prev = worldResults[worldIndex - 1];
  return prev != null && prev > 0;
}

export function areAllWorldsCompleted(worldResults) {
  return worldResults.length === 10 && worldResults.every((r) => r != null && r > 0);
}

export function countCompletedActivities(completedActivities = {}) {
  return Object.values(completedActivities).filter(Boolean).length;
}
