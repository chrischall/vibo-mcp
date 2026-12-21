import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RateLimitError } from '@chrischall/mcp-utils';
import { ViboClient } from '../src/client.js';
import { GET_ME } from '../src/gql.js';
import { stubUpload } from './helpers.js';

const ENV_KEYS = ['VIBO_EMAIL', 'VIBO_PASSWORD', 'VIBO_ACCESS_TOKEN', 'VIBO_REFRESH_TOKEN', 'VIBO_API_URL', 'VIBO_SESSION_FILE'];
let dir: string;
beforeEach(() => {
  for (const k of ENV_KEYS) delete process.env[k];
  dir = mkdtempSync(join(tmpdir(), 'vibo-pacing-'));
  process.env.VIBO_SESSION_FILE = join(dir, 'session.json');
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  rmSync(dir, { recursive: true, force: true });
  for (const k of ENV_KEYS) delete process.env[k];
});

const me = () => new Response(JSON.stringify({ data: { me: { _id: 'u1' } } }), { status: 200, headers: { 'content-type': 'application/json' } });
const signedIn = () =>
  new Response(JSON.stringify({ data: { signIn: { accessToken: 'at', refreshToken: 'rt' } } }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
const tooMany = (retryAfter?: string) =>
  new Response(JSON.stringify({ errors: [{ message: 'Too many requests' }] }), {
    status: 429,
    headers: { 'content-type': 'application/json', ...(retryAfter === undefined ? {} : { 'retry-after': retryAfter }) },
  });

/** A global fetch that answers signIn with `onSignIn` and everything else with `onData`. */
function server(onData: (n: number) => Response, onSignIn: (n: number) => Response = signedIn) {
  let data = 0;
  let signIns = 0;
  const starts: number[] = [];
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) => {
    starts.push(Date.now());
    const { query } = JSON.parse(String(init?.body)) as { query: string };
    if (query.includes('signIn(')) return onSignIn(++signIns);
    return onData(++data);
  });
  return { data: () => data, signIns: () => signIns, starts };
}

function client(sleeps: number[], extra: { minIntervalMs?: number; noSleep?: boolean } = {}) {
  return new ViboClient({
    accessToken: 'at',
    minIntervalMs: extra.minIntervalMs ?? 0,
    ...(extra.noSleep ? {} : { sleep: async (ms: number) => void sleeps.push(ms) }),
  });
}

describe('ViboClient — rate-limit back-off', () => {
  it('waits out Retry-After on a 429 and then succeeds', async () => {
    const s = server((n) => (n === 1 ? tooMany('3') : me()));
    const sleeps: number[] = [];
    await expect(client(sleeps).gql(GET_ME)).resolves.toEqual({ me: { _id: 'u1' } });
    expect(s.data()).toBe(2);
    expect(sleeps).toEqual([3000]);
  });

  it('uses a short default wait when the 429 names none', async () => {
    server((n) => (n === 1 ? tooMany() : me()));
    const sleeps: number[] = [];
    await client(sleeps).gql(GET_ME);
    expect(sleeps).toEqual([2000]);
  });

  it('gives up after two retries with a rate-limit error', async () => {
    const s = server(() => tooMany('1'));
    const sleeps: number[] = [];
    const err = await client(sleeps).gql(GET_ME).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(RateLimitError);
    expect((err as RateLimitError).retryAfterSeconds).toBe(1);
    expect(s.data()).toBe(3);
    expect(sleeps).toEqual([1000, 1000]);
  });

  it('caps a long Retry-After so the call still ends within about 25 s', async () => {
    server(() => tooMany('120'));
    const sleeps: number[] = [];
    await expect(client(sleeps).gql(GET_ME)).rejects.toBeInstanceOf(RateLimitError);
    expect(sleeps.every((ms) => ms <= 10_000)).toBe(true);
    expect(sleeps.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(20_000);
  });

  it('never re-sends a mutation refused with a 429', async () => {
    const s = server(() => tooMany('1'));
    const sleeps: number[] = [];
    const err = await client(sleeps)
      .gql('mutation toggleSongLike($id: ID!) { toggleSongLike(id: $id) }', { id: 's1' })
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(RateLimitError);
    expect((err as RateLimitError).retryAfterSeconds).toBe(1);
    expect(s.data()).toBe(1);
    expect(sleeps).toEqual([]);
  });

  it('never re-sends an upload refused with a 429', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => tooMany('4'));
    const sleeps: number[] = [];
    const err = await client(sleeps)
      .gqlUpload('mutation u($f: Upload!) { u(file: $f) }', { f: null }, { 'variables.f': stubUpload('x', 'a.jpg') })
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(RateLimitError);
    expect((err as RateLimitError).retryAfterSeconds).toBe(4);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('never retries a 403', async () => {
    const s = server(() => new Response(JSON.stringify({ errors: [{ message: 'Forbidden', code: 'FORBIDDEN' }] }), { status: 403 }));
    const sleeps: number[] = [];
    await expect(client(sleeps).gql(GET_ME)).rejects.toThrow();
    expect(s.data()).toBe(1);
    expect(sleeps).toEqual([]);
  });

  it('never re-sends the password when the sign-in is rate limited', async () => {
    const s = server(() => me(), () => tooMany('1'));
    const sleeps: number[] = [];
    const c = new ViboClient({ email: 'a@example.com', password: 'pw', minIntervalMs: 0, sleep: async (ms) => void sleeps.push(ms) });
    await expect(c.gql(GET_ME)).rejects.toThrow();
    expect(s.signIns()).toBe(1);
    expect(sleeps).toEqual([]);
  });
});

describe('ViboClient — request pacing', () => {
  it('starts requests at least 250 ms apart by default, the sign-in included', async () => {
    vi.useFakeTimers();
    const s = server(() => me());
    const c = new ViboClient({ email: 'a@example.com', password: 'pw' });
    const all = Promise.all([c.gql(GET_ME), c.gql(GET_ME), c.gql(GET_ME)]);
    await vi.runAllTimersAsync();
    await all;
    expect(s.signIns()).toBe(1);
    expect(s.starts).toHaveLength(4);
    for (let i = 1; i < s.starts.length; i += 1) expect(s.starts[i]! - s.starts[i - 1]!).toBeGreaterThanOrEqual(250);
  });

  it('paces uploads on the same queue', async () => {
    vi.useFakeTimers();
    const starts: number[] = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      starts.push(Date.now());
      return me();
    });
    const c = new ViboClient({ accessToken: 'at', minIntervalMs: 400 });
    const file = stubUpload('x', 'a.jpg');
    const all = Promise.all([
      c.gql(GET_ME),
      c.gqlUpload('mutation u($f: Upload!) { u(file: $f) }', { f: null }, { 'variables.f': file }),
    ]);
    await vi.runAllTimersAsync();
    await all;
    expect(starts[1]! - starts[0]!).toBeGreaterThanOrEqual(400);
  });
});
