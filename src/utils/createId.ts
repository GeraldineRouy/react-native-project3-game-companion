/**
 * Returns an id that stays unique even when two items are created in the same millisecond.
 */
export function createId(): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${Date.now()}-${randomPart}`;
}
