import { createHash, randomBytes as mockRandomBytes } from 'node:crypto';

import * as AppleAuthentication from 'expo-apple-authentication';

import { createNonce, displayNameOf, signInWithApple } from '../apple';

jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  getRandomBytes: (n: number) => new Uint8Array(mockRandomBytes(n)),
  digestStringAsync: async (_algorithm: string, data: string) => mockSha256(data),
}));
const mockSha256 = (data: string) => createHash('sha256').update(data).digest('hex');
jest.mock('expo-apple-authentication', () => ({
  AppleAuthenticationScope: { FULL_NAME: 0, EMAIL: 1 },
  signInAsync: jest.fn(),
  isAvailableAsync: jest.fn(async () => true),
}));

const mockSignInWithIdToken = jest.fn();
const mockUpdateUser = jest.fn();
const mockIs = jest.fn();
const mockEq = jest.fn(() => ({ is: mockIs }));
const mockUpdate = jest.fn(() => ({ eq: mockEq }));
jest.mock('../supabase', () => ({ getSupabase: () => ({ auth: { signInWithIdToken: mockSignInWithIdToken, updateUser: mockUpdateUser }, from: () => ({ update: mockUpdate }) }) }));

const signInAsync = AppleAuthentication.signInAsync as jest.Mock;
const name = (givenName: string | null, familyName: string | null) => ({ namePrefix: null, givenName, middleName: null, familyName, nameSuffix: null, nickname: null });

beforeEach(() => {
  jest.clearAllMocks();
  mockSignInWithIdToken.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });
  mockIs.mockResolvedValue({ error: null });
  mockUpdateUser.mockResolvedValue({ data: {}, error: null });
});

describe('createNonce', () => {
  it('returns a random raw nonce and its SHA-256 hex', async () => {
    const a = await createNonce();
    const b = await createNonce();
    expect(a.raw).toMatch(/^[0-9a-f]{64}$/);
    expect(a.hashed).toBe(createHash('sha256').update(a.raw).digest('hex'));
    expect(a.raw).not.toBe(b.raw);
  });
});

describe('displayNameOf', () => {
  it('joins the parts Apple sent and is empty on later sign-ins', () => {
    expect(displayNameOf(name('Anna', 'Nowak'))).toBe('Anna Nowak');
    expect(displayNameOf(name(null, null))).toBe('');
    expect(displayNameOf(null)).toBe('');
  });
});

describe('signInWithApple', () => {
  it('sends the hashed nonce to Apple and the raw nonce to Supabase', async () => {
    signInAsync.mockResolvedValue({ identityToken: 'id-token', fullName: name(null, null) });
    await expect(signInWithApple()).resolves.toBe('signedIn');
    const sentToApple = signInAsync.mock.calls[0][0].nonce;
    const { nonce: sentToSupabase, token, provider } = mockSignInWithIdToken.mock.calls[0][0];
    expect(provider).toBe('apple');
    expect(token).toBe('id-token');
    expect(sentToApple).toBe(createHash('sha256').update(sentToSupabase).digest('hex'));
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockUpdateUser).not.toHaveBeenCalled();
  });

  it('saves the name on the first sign-in as user metadata (a trigger copies it into the profile)', async () => {
    signInAsync.mockResolvedValue({ identityToken: 'id-token', fullName: name('Anna', 'Nowak') });
    await signInWithApple();
    expect(mockUpdateUser).toHaveBeenCalledTimes(1);
    expect(mockUpdateUser).toHaveBeenCalledWith({ data: { full_name: 'Anna Nowak' } });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('retries the metadata write once, then writes the profile directly without overwriting a saved name', async () => {
    signInAsync.mockResolvedValue({ identityToken: 'id-token', fullName: name('Anna', 'Nowak') });
    mockUpdateUser.mockResolvedValue({ data: {}, error: new Error('network') });
    await expect(signInWithApple()).resolves.toBe('signedIn');
    expect(mockUpdateUser).toHaveBeenCalledTimes(2);
    expect(mockUpdate).toHaveBeenCalledWith({ display_name: 'Anna Nowak' });
    expect(mockEq).toHaveBeenCalledWith('id', 'user-1');
    expect(mockIs).toHaveBeenCalledWith('display_name', null);
  });

  it('stops after the second metadata attempt when it succeeds', async () => {
    signInAsync.mockResolvedValue({ identityToken: 'id-token', fullName: name('Anna', 'Nowak') });
    mockUpdateUser.mockResolvedValueOnce({ data: {}, error: new Error('network') });
    await signInWithApple();
    expect(mockUpdateUser).toHaveBeenCalledTimes(2);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it('returns cancelled when the user closes the sheet', async () => {
    signInAsync.mockRejectedValue(Object.assign(new Error('canceled'), { code: 'ERR_REQUEST_CANCELED' }));
    await expect(signInWithApple()).resolves.toBe('cancelled');
    expect(mockSignInWithIdToken).not.toHaveBeenCalled();
  });

  it('throws other Apple and Supabase errors', async () => {
    signInAsync.mockRejectedValueOnce(Object.assign(new Error('failed'), { code: 'ERR_REQUEST_FAILED' }));
    await expect(signInWithApple()).rejects.toThrow('failed');
    signInAsync.mockResolvedValue({ identityToken: 'id-token', fullName: null });
    mockSignInWithIdToken.mockResolvedValue({ data: { user: null }, error: new Error('invalid nonce') });
    await expect(signInWithApple()).rejects.toThrow('invalid nonce');
  });
});
