// iOS keeps at most 64 pending local notifications per app and silently drops the rest.
export const IOS_PENDING_LIMIT = 64;

export type QueueItem = { id: string; repeats: boolean; /** Fire time in ms for one-off items. */ at: number };

/**
 * Picks what to hand to the OS: repeating triggers first (one slot covers every future
 * occurrence), then the soonest one-off items. Past one-off items are dropped. The rest wait
 * for the next top-up on app foreground.
 */
export function planQueue<T extends QueueItem>(wanted: T[], now: number, limit = IOS_PENDING_LIMIT): T[] {
  return wanted
    .filter((n) => n.repeats || n.at > now)
    .sort((a, b) => Number(b.repeats) - Number(a.repeats) || a.at - b.at)
    .slice(0, limit);
}
