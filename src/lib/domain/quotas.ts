export const BROWSE_LIMIT_PER_DAY = 20;
export const MESSAGE_LIMIT_PER_DAY = 10;

export function isBrowseAllowed(currentCount: number) {
  return currentCount < BROWSE_LIMIT_PER_DAY;
}

export function isMessageAllowed(currentCount: number) {
  return currentCount < MESSAGE_LIMIT_PER_DAY;
}

export function getRemainingBrowseCount(currentCount: number) {
  return Math.max(BROWSE_LIMIT_PER_DAY - currentCount, 0);
}

export function getRemainingMessageCount(currentCount: number) {
  return Math.max(MESSAGE_LIMIT_PER_DAY - currentCount, 0);
}
