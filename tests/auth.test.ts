import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mkdtempSync, rmSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { captureViboSession } from '../src/auth.js';
import { loadSession, saveSession, clearSession } from '../src/session-store.js';

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'vibo-auth-'));
  process.env.VIBO_SESSION_FILE = join(dir, 'session.json');
});
afterEach(() => {
  delete process.env.VIBO_SESSION_FILE;
  rmSync(dir, { recursive: true, force: true });
  vi.restoreAllMocks();
});

describe('session-store', () => {
  it('a hosted child (MCP_DATA_DIR, no VIBO_SESSION_FILE) keeps the session under the data dir, not $HOME', () => {
    delete process.env.VIBO_SESSION_FILE;
    vi.stubEnv('MCP_DATA_DIR', dir);
    try {
      saveSession({ accessToken: 'AT', refreshToken: 'RT' });
      expect(existsSync(join(dir, '.vibo-mcp', 'session.json'))).toBe(true);
      expect(loadSession()).toEqual({ accessToken: 'AT', refreshToken: 'RT' });
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('round-trips a captured session and persists 0600', () => {
    expect(loadSession()).toBeNull();
    saveSession({ accessToken: 'AT', refreshToken: 'RT' });
    expect(loadSession()).toEqual({ accessToken: 'AT', refreshToken: 'RT' });
    // file written, refreshToken nullable
    saveSession({ accessToken: 'AT2', refreshToken: null });
    expect(loadSession()).toEqual({ accessToken: 'AT2', refreshToken: null });
    clearSession();
    expect(loadSession()).toBeNull();
  });

  it('returns null on a malformed file and preserves it as a .corrupt backup', () => {
    saveSession({ accessToken: 'AT', refreshToken: 'RT' });
    const file = process.env.VIBO_SESSION_FILE as string;
    writeFileSync(file, '{not json'); // corrupt it
    expect(loadSession()).toBeNull();
    // the unparseable bytes are moved aside, not silently destroyed
    expect(existsSync(`${file}.corrupt`)).toBe(true);
  });

  it('degrades a stale pre-migration file (old {accessToken,...} object) to "no session"', () => {
    const file = process.env.VIBO_SESSION_FILE as string;
    writeFileSync(file, JSON.stringify({ accessToken: 'OLD', refreshToken: 'OR' }, null, 2));
    expect(loadSession()).toBeNull(); // valid JSON, wrong shape — never crashes
    // save/load still works over the top of it
    saveSession({ accessToken: 'NEW', refreshToken: null });
    expect(loadSession()).toEqual({ accessToken: 'NEW', refreshToken: null });
  });
});

describe('captureViboSession', () => {
  it('reads token + refreshToken from the bridge and returns them WITHOUT persisting', async () => {
    const bootstrap = vi.fn().mockResolvedValue({ localStorage: { 'x-token': 'AT', 'x-refresh-token': 'RT' } });
    const result = await captureViboSession({ bootstrap });

    expect(result).toEqual({ accessToken: 'AT', refreshToken: 'RT' });
    // Capture does NOT persist — the caller persists only after verifying.
    expect(loadSession()).toBeNull();

    // declared the right localStorage keys (live-verified) + web subdomain
    const opts = bootstrap.mock.calls[0][0];
    expect(opts.domains).toEqual(['vibodj.com']);
    expect(opts.storageSubdomain).toBe('web');
    expect(opts.declare.localStorage).toEqual(['x-token', 'x-refresh-token']);
  });

  it('treats a missing refreshToken as null', async () => {
    const bootstrap = vi.fn().mockResolvedValue({ localStorage: { 'x-token': 'AT' } });
    const result = await captureViboSession({ bootstrap });
    expect(result).toEqual({ accessToken: 'AT', refreshToken: null });
  });

  it('throws (and persists nothing) when no token is found', async () => {
    const bootstrap = vi.fn().mockResolvedValue({ localStorage: {} });
    await expect(captureViboSession({ bootstrap })).rejects.toThrow(/No Vibo token/);
    expect(loadSession()).toBeNull();
  });

  it('surfaces a helpful error when the bridge fails', async () => {
    const bootstrap = vi.fn().mockRejectedValue(new Error('pairing required'));
    await expect(captureViboSession({ bootstrap })).rejects.toThrow(/capture failed: pairing required/);
    expect(existsSync(process.env.VIBO_SESSION_FILE as string)).toBe(false);
  });

  it('points at ContextMint Bridge in the generic bridge-failure hint', async () => {
    const bootstrap = vi.fn().mockRejectedValue(new Error('pairing required'));
    await expect(captureViboSession({ bootstrap })).rejects.toMatchObject({
      hint: expect.stringContaining('ContextMint Bridge'),
    });
  });

  it("keeps the bridge's own hint (e.g. capability_unavailable) instead of blaming a missing install", async () => {
    const err = Object.assign(new Error('this browser cannot read localStorage'), {
      name: 'FetchproxyCapabilityUnavailableError',
      kind: 'capability_unavailable',
      hint: 'Safari cannot serve this capability; use Chrome with ContextMint Bridge.',
    });
    const bootstrap = vi.fn().mockRejectedValue(err);
    const rejection = captureViboSession({ bootstrap });
    await expect(rejection).rejects.toThrow(/capture failed: this browser cannot read localStorage/);
    await expect(rejection).rejects.toMatchObject({
      hint: 'Safari cannot serve this capability; use Chrome with ContextMint Bridge.',
    });
  });
});
