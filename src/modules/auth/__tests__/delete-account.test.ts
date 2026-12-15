import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js';

import { deleteAccount, DeleteAccountError } from '../delete-account';
import { clearAuthStorage } from '../session-storage';

jest.mock('../session-storage', () => ({ clearAuthStorage: jest.fn() }));

const mockGetSession = jest.fn();
const mockSignOut = jest.fn(async () => ({ error: null }));
const mockInvoke = jest.fn();
jest.mock('../supabase', () => ({ getSupabase: () => ({ auth: { getSession: mockGetSession, signOut: mockSignOut }, functions: { invoke: mockInvoke } }) }));

const codeOf = (promise: Promise<unknown>) => promise.then(() => 'resolved', (e: unknown) => (e instanceof DeleteAccountError ? e.code : 'other'));

beforeEach(() => {
  jest.clearAllMocks();
  mockGetSession.mockResolvedValue({ data: { session: { access_token: 't' } } });
});

it('calls the function, then drops the local session and storage', async () => {
  mockInvoke.mockResolvedValue({ data: { deleted: true }, error: null });
  await deleteAccount();
  expect(mockInvoke).toHaveBeenCalledWith('delete-account', { method: 'POST' });
  expect(mockInvoke.mock.calls[0][1]).not.toHaveProperty('body');
  expect(mockSignOut).toHaveBeenCalledWith({ scope: 'local' });
  expect(clearAuthStorage).toHaveBeenCalled();
});

it('keeps the session when the server fails, with a code for the UI', async () => {
  mockInvoke.mockResolvedValue({ data: null, error: new FunctionsHttpError(new Response('{}', { status: 500 })) });
  expect(await codeOf(deleteAccount())).toBe('failed');
  mockInvoke.mockResolvedValue({ data: null, error: new FunctionsHttpError(new Response('{}', { status: 401 })) });
  expect(await codeOf(deleteAccount())).toBe('notSignedIn');
  mockInvoke.mockResolvedValue({ data: null, error: new FunctionsFetchError(new Error('offline')) });
  expect(await codeOf(deleteAccount())).toBe('network');
  expect(mockSignOut).not.toHaveBeenCalled();
  expect(clearAuthStorage).not.toHaveBeenCalled();
});

it('does not call the server without a session', async () => {
  mockGetSession.mockResolvedValue({ data: { session: null } });
  expect(await codeOf(deleteAccount())).toBe('notSignedIn');
  expect(mockInvoke).not.toHaveBeenCalled();
});
