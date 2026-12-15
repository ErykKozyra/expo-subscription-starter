// What a restored backup may change. Pure, unit tested. A backup can come from another device or from a file
// someone edited, so only known keys are taken, and device-bound or consent related values keep the current value.

/** Known keys from `restored`, `current` for everything else, and `current` for every key in `keep`. */
export function restoreState<T extends object>(current: T, restored: unknown, defaults: T, keep: readonly (keyof T)[]): T {
  const source = restored !== null && typeof restored === 'object' ? (restored as Record<string, unknown>) : {};
  const next: Record<string, unknown> = {};
  for (const key of Object.keys(defaults)) {
    const useRestored = !keep.includes(key as keyof T) && Object.prototype.hasOwnProperty.call(source, key);
    next[key] = useRestored ? source[key] : current[key as keyof T];
  }
  return next as T;
}
