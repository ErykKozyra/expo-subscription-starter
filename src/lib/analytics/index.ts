import type { AnalyticsEventName, AnalyticsEvents } from './events';

export type { AnalyticsEventName, AnalyticsEvents };

export type AnalyticsProvider = {
  track(name: string, properties: Record<string, string | number | boolean>): void;
  flush(): Promise<void>;
};

let provider: AnalyticsProvider | null = null;

/** Set once at startup (see lib/analytics/setup.ts). Null keeps analytics a no-op. */
export function setAnalyticsProvider(next: AnalyticsProvider | null) {
  provider = next;
}

type Args<K extends AnalyticsEventName> = AnalyticsEvents[K] extends undefined ? [] : [AnalyticsEvents[K]];

export const analytics = {
  track<K extends AnalyticsEventName>(name: K, ...args: Args<K>) {
    provider?.track(name, (args[0] ?? {}) as Record<string, string | number | boolean>);
  },
  flush: () => provider?.flush() ?? Promise.resolve(),
  get enabled() {
    return provider !== null;
  },
};
