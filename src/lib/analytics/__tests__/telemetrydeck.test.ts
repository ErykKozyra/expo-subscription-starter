import { buildSignal, createTelemetryDeckProvider, ingestUrl } from '../providers/telemetrydeck';

jest.mock('expo-crypto', () => ({
  randomUUID: () => 'uuid-1',
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  digestStringAsync: async (_: string, value: string) => `hash(${value})`,
}));

const tick = () => new Promise((resolve) => setImmediate(resolve));

describe('TelemetryDeck client', () => {
  it('uses the v3 ingest URL with the namespace', () => {
    expect(ingestUrl('com.example')).toBe('https://nom.telemetrydeck.com/v3/com.example/');
  });

  it('builds flat v3 events with string isTestMode', () => {
    const signal = buildSignal({ appId: 'APP', clientUser: 'u', sessionId: 's', type: 'paywall_shown', testMode: true, now: new Date('2026-11-28T10:00:00Z'), properties: { placement: 'onboarding' } });
    expect(signal).toEqual({ placement: 'onboarding', appID: 'APP', clientUser: 'u', sessionID: 's', type: 'paywall_shown', receivedAt: '2026-11-28T10:00:00.000Z', isTestMode: 'true' });
  });

  it('batches signals with context and keeps them queued after a network failure', async () => {
    const fetchImpl = jest.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ ok: true, status: 200 });
    const provider = createTelemetryDeckProvider({ appId: 'APP', namespace: 'ns', testMode: false, context: () => ({ 'App.language': 'pl' }), fetchImpl });
    provider.clearQueue();
    provider.track('app_open', {});
    provider.track('export_completed', {});
    await tick();

    await provider.flush();
    await provider.flush();
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    const sent = JSON.parse(fetchImpl.mock.calls[1][1].body);
    expect(sent.map((s: { type: string }) => s.type)).toEqual(['app_open', 'export_completed']);
    expect(sent[0]).toMatchObject({ clientUser: 'hash(uuid-1)', 'App.language': 'pl', isTestMode: 'false' });

    await provider.flush();
    expect(fetchImpl).toHaveBeenCalledTimes(2); // queue empty after the successful send
    provider.dispose();
  });

  const setup = (fetchImpl: jest.Mock) => {
    const provider = createTelemetryDeckProvider({ appId: 'APP', namespace: 'ns', testMode: false, context: () => ({}), fetchImpl });
    provider.clearQueue();
    return provider;
  };

  it('drops a batch the server rejects for good (4xx) but keeps it on 5xx and 429', async () => {
    const fetchImpl = jest.fn().mockResolvedValueOnce({ ok: false, status: 422, text: async () => 'bad' }).mockResolvedValueOnce({ ok: false, status: 503 }).mockResolvedValue({ ok: true, status: 200 });
    const provider = setup(fetchImpl);
    provider.track('app_open', {});
    await tick();
    await provider.flush(); // 422: dropped
    await provider.flush(); // queue empty, nothing sent
    expect(fetchImpl).toHaveBeenCalledTimes(1);

    provider.track('app_open', {});
    await tick();
    await provider.flush(); // 503: kept
    await provider.flush(); // 200: sent
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(JSON.parse(fetchImpl.mock.calls[2][1].body)).toHaveLength(1);
    provider.dispose();
  });

  it('sends nothing after dispose, even for a track that was waiting for the user id', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({ ok: true, status: 200 });
    const provider = setup(fetchImpl);
    provider.track('app_open', {});
    provider.dispose(); // opted out before the hash resolved
    provider.clearQueue();
    await tick();
    await provider.flush();
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
