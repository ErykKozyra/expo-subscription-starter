// In-house TelemetryDeck client on the ingest API v3 (docs.telemetrydeck.com/ingest/v3/).
// Signals queue in MMKV, go out in batches, and stay queued after a failure until the next
// foreground. No SDK, no crypto polyfill: hashing uses expo-crypto.
import * as Crypto from 'expo-crypto';
import { AppState } from 'react-native';

import { storage } from '@/lib/storage/mmkv';

import type { AnalyticsProvider } from '..';

const QUEUE_KEY = 'telemetrydeck-queue';
const INSTALL_ID_KEY = 'telemetrydeck-install-id';
const MAX_QUEUED = 500;
const FLUSH_DELAY_MS = 10_000;
const BATCH_SIZE = 100;

export type Signal = Record<string, string | number | boolean>;

type Options = {
  appId: string;
  namespace: string;
  testMode: boolean;
  /** Added to every signal (app language, device region). */
  context: () => Record<string, string>;
  fetchImpl?: typeof fetch;
};

export function ingestUrl(namespace: string) {
  return `https://nom.telemetrydeck.com/v3/${encodeURIComponent(namespace)}/`;
}

/** A random install UUID, never tied to the person. */
function installId(): string {
  let id = storage.getString(INSTALL_ID_KEY);
  if (!id) {
    id = Crypto.randomUUID();
    storage.set(INSTALL_ID_KEY, id);
  }
  return id;
}

/** SHA-256 hex of the install id: the clientUser TelemetryDeck sees and the RevenueCat attribute. */
export function hashedUserId(): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, installId());
}

function readQueue(): Signal[] {
  try {
    return JSON.parse(storage.getString(QUEUE_KEY) ?? '[]') as Signal[];
  } catch {
    return [];
  }
}

const writeQueue = (queue: Signal[]) => storage.set(QUEUE_KEY, JSON.stringify(queue.slice(-MAX_QUEUED)));

/** Drops signals that were queued but not sent (opt-out, or a queue left by an earlier build). */
export const clearTelemetryQueue = () => storage.remove(QUEUE_KEY);

// 4xx other than "slow down" means the batch will never be accepted (bad data, wrong namespace): drop it.
const isPermanentFailure = (status: number) => status >= 400 && status < 500 && status !== 408 && status !== 429;

/** Builds one v3 event: required appID, clientUser, receivedAt; custom keys flat at the top level. */
export function buildSignal(input: { appId: string; clientUser: string; sessionId: string; type: string; testMode: boolean; now: Date; properties: Signal }): Signal {
  return {
    ...input.properties,
    appID: input.appId,
    clientUser: input.clientUser,
    sessionID: input.sessionId,
    type: input.type,
    receivedAt: input.now.toISOString(),
    isTestMode: input.testMode ? 'true' : 'false',
  };
}

export function createTelemetryDeckProvider(options: Options): AnalyticsProvider & { dispose(): void; clearQueue(): void } {
  const send = options.fetchImpl ?? fetch;
  const sessionId = Crypto.randomUUID();
  const userPromise = hashedUserId();
  let timer: ReturnType<typeof setTimeout> | null = null;
  let flushing: Promise<void> | null = null;
  let disposed = false;

  const flush = (): Promise<void> => {
    if (timer) clearTimeout(timer);
    timer = null;
    flushing ??= (async () => {
      while (!disposed) {
        const batch = readQueue().slice(0, BATCH_SIZE);
        if (!batch.length) return;
        try {
          const response = await send(ingestUrl(options.namespace), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify(batch),
          });
          if (!response.ok && !isPermanentFailure(response.status)) return; // 5xx, 408, 429: keep the queue for the next foreground
          if (!response.ok) console.warn(`[analytics] TelemetryDeck rejected a batch (${response.status}), dropped`);
          if (!disposed) writeQueue(readQueue().slice(batch.length));
        } catch {
          return; // Offline: keep the queue for the next foreground.
        }
      }
    })().finally(() => {
      flushing = null;
    });
    return flushing;
  };

  const subscription = AppState.addEventListener('change', (state) => {
    if (state === 'active' || state === 'background') void flush();
  });

  return {
    track(type, properties) {
      void userPromise.then((clientUser) => {
        if (disposed) return; // opted out while the user id was still being hashed
        const signal = buildSignal({ appId: options.appId, clientUser, sessionId, type, testMode: options.testMode, now: new Date(), properties: { ...properties, ...options.context() } });
        writeQueue([...readQueue(), signal]);
        timer ??= setTimeout(() => void flush(), FLUSH_DELAY_MS);
      });
    },
    flush,
    clearQueue: clearTelemetryQueue,
    dispose() {
      disposed = true;
      if (timer) clearTimeout(timer);
      subscription.remove();
    },
  };
}
