import { describe, it, expect, vi, afterAll, afterEach, beforeAll, beforeEach } from 'vitest';
import { client } from '../../src/client.js';
import { registerEventTools } from '../../src/tools/events.js';
import { LIST_HISTORY_EVENTS, LIST_UPCOMING_EVENTS } from '../../src/gql.js';
import { createTestHarness } from '../helpers.js';
import { parseToolResult } from '@chrischall/mcp-utils/test';

type Ev = { _id: string; title: string; date?: string; role: string };
type Vars = { filter?: { q: string }; pagination: { skip: number; limit: number } };

const ev = (id: string, date?: string): Ev => ({ _id: id, title: `Event ${id}`, ...(date ? { date } : {}), role: 'host' });
const line = (id: string, date: string) => `Event ${id} — ${date} — host, open`;

const gql = vi.spyOn(client, 'gql');
let harness: Awaited<ReturnType<typeof createTestHarness>>;

/** Serve the two lists page by page, honouring skip/limit (and at most `cap` per page). */
function serve(lists: { upcoming?: Ev[]; history?: Ev[] }, opts: { cap?: number; totals?: boolean } = {}): void {
  const { cap = Infinity, totals = true } = opts;
  gql.mockImplementation(async (doc: string, vars?: Record<string, unknown>) => {
    const { skip, limit } = (vars as Vars).pagination;
    const past = doc === LIST_HISTORY_EVENTS;
    const all = (past ? lists.history : lists.upcoming) ?? [];
    const size = Math.min(limit, cap);
    const page = {
      events: all.slice(skip, skip + size),
      next: skip + size < all.length ? { skip: skip + size, limit } : null,
      ...(totals ? { totalCount: all.length } : {}),
    };
    return (past ? { historyEvents: page } : { upcomingEvents: page }) as never;
  });
}

const docs = () => gql.mock.calls.map((c) => c[0]);
async function brief(args: Record<string, unknown>): Promise<string[]> {
  return parseToolResult<{ data: string[] }>(await harness.callTool('vibo_list_events', { view: 'brief', ...args })).data;
}

beforeAll(async () => { harness = await createTestHarness((s) => registerEventTools(s, client)); });
beforeEach(() => {
  gql.mockReset();
  vi.stubEnv('MCP_USER_TZ', 'UTC');
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-04-01T12:00:00Z') });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); });
afterAll(async () => { await harness.close(); });

describe('vibo_list_events start/end', () => {
  it('keeps both inclusive ends and drops the days outside', async () => {
    serve({ upcoming: [ev('a', '2027-04-09'), ev('b', '2027-04-10'), ev('c', '2027-04-11'), ev('d', '2027-04-12'), ev('e', '2027-04-13')] });
    expect(await brief({ start: '2027-04-10', end: '2027-04-12' })).toEqual([
      line('b', '2027-04-10'), line('c', '2027-04-11'), line('d', '2027-04-12'),
    ]);
  });

  it('filters on the day the line prints, in the caller\'s zone', async () => {
    vi.stubEnv('MCP_USER_TZ', 'America/New_York');
    serve({ upcoming: [ev('late', '2027-04-11T02:00:00.000Z')] });
    expect(await brief({ start: '2027-04-10', end: '2027-04-10' })).toEqual([line('late', '2027-04-10')]);
    expect(await brief({ start: '2027-04-11', end: '2027-04-11' })).toEqual(['-- none']);
  });

  it('leaves an omitted end open, and passes q through', async () => {
    serve({ upcoming: [ev('a', '2027-04-10'), ev('b', '2029-01-01')] });
    expect(await brief({ start: '2027-04-11', q: 'Event' })).toEqual([line('b', '2029-01-01')]);
    expect(gql).toHaveBeenCalledWith(LIST_UPCOMING_EVENTS, { pagination: { skip: 0, limit: 100 }, filter: { q: 'Event' } });
    expect(await brief({ end: '2027-04-10' })).toEqual([line('a', '2027-04-10')]);
  });

  it('counts undated events in one note instead of dropping them silently', async () => {
    serve({ upcoming: [ev('x'), ev('a', '2027-04-10'), ev('y')] });
    expect(await brief({ start: '2027-04-10', end: '2027-04-10' })).toEqual([
      '-- 2 events with no date, not shown', line('a', '2027-04-10'),
    ]);
    serve({ upcoming: [ev('x')] });
    expect(await brief({ start: '2027-04-10', end: '2027-04-10' })).toEqual(['-- 1 event with no date, not shown', '-- none']);
  });

  it('reads past the first page to find a match, even when Vibo serves short pages', async () => {
    const many = Array.from({ length: 150 }, (_, i) => ev(`f${i}`, '2027-06-01'));
    serve({ upcoming: [...many, ev('hit', '2027-04-10')] }, { cap: 60 });
    expect(await brief({ start: '2027-04-10', end: '2027-04-10' })).toEqual([line('hit', '2027-04-10')]);
    expect(gql.mock.calls.map((c) => (c[1] as Vars).pagination.skip)).toEqual([0, 60, 120]);
  });

  it('follows `next` when Vibo gives no total', async () => {
    const many = Array.from({ length: 100 }, (_, i) => ev(`f${i}`, '2027-06-01'));
    serve({ upcoming: [...many, ev('hit', '2027-04-10')] }, { totals: false });
    expect(await brief({ start: '2027-04-10', end: '2027-04-10' })).toEqual([line('hit', '2027-04-10')]);
  });

  it('says so when the list is too long to check in full', async () => {
    serve({ upcoming: Array.from({ length: 1500 }, (_, i) => ev(`f${i}`, '2027-06-01')) });
    expect(await brief({ start: '2027-04-10', end: '2027-04-10' })).toEqual([
      '-- only 1000 events were checked for these dates; narrow with q', '-- none',
    ]);
    expect(gql).toHaveBeenCalledTimes(10);
  });

  it('pages the MATCHES with limit/skip and notes "-- N of M shown"', async () => {
    serve({ upcoming: [ev('a', '2027-04-10'), ev('b', '2027-04-10'), ev('c', '2027-04-11'), ev('z', '2027-09-01')] });
    const range = { start: '2027-04-10', end: '2027-04-11' };
    expect(await brief({ ...range, limit: 2 })).toEqual([line('a', '2027-04-10'), line('b', '2027-04-10'), '-- 2 of 3 shown']);
    expect(await brief({ ...range, limit: 2, skip: 2 })).toEqual([line('c', '2027-04-11')]);
  });

  it('reads the past list too when the range reaches today or earlier, in date order without repeats', async () => {
    serve({
      upcoming: [ev('b', '2027-04-02'), ev('today', '2027-04-01')],
      history: [ev('today', '2027-04-01'), ev('a', '2027-03-30'), ev('old', '2026-01-01')],
    });
    expect(await brief({ start: '2027-03-29', end: '2027-04-04' })).toEqual([
      line('a', '2027-03-30'), line('today', '2027-04-01'), line('b', '2027-04-02'),
    ]);
    expect(docs().sort()).toEqual([LIST_HISTORY_EVENTS, LIST_UPCOMING_EVENTS].sort());
  });

  it('end alone has no lower bound: an end before today finds the past events up to it', async () => {
    serve({
      upcoming: [ev('u', '2027-04-20')],
      history: [ev('after', '2027-03-16'), ev('on', '2027-03-15'), ev('before', '2026-01-01')],
    });
    expect(await brief({ end: '2027-03-15' })).toEqual([line('before', '2026-01-01'), line('on', '2027-03-15')]);
  });

  it('end alone in the future reads past and upcoming; past:false keeps it to upcoming', async () => {
    serve({ upcoming: [ev('u', '2027-04-10'), ev('v', '2027-04-11')], history: [ev('h', '2027-03-30')] });
    expect(await brief({ end: '2027-04-10' })).toEqual([line('h', '2027-03-30'), line('u', '2027-04-10')]);
    expect(await brief({ end: '2027-04-10', past: false })).toEqual([line('u', '2027-04-10')]);
  });

  it('reads only upcoming for a future range, and only the list `past` names when it is given', async () => {
    serve({ upcoming: [ev('u', '2027-04-01')], history: [ev('h', '2027-03-30')] });
    await brief({ start: '2027-04-02' });
    expect(docs()).toEqual([LIST_UPCOMING_EVENTS]);
    gql.mockClear();
    expect(await brief({ past: true, start: '2027-03-01' })).toEqual([line('h', '2027-03-30')]);
    expect(docs()).toEqual([LIST_HISTORY_EVENTS]);
    gql.mockClear();
    expect(await brief({ past: false, start: '2027-03-01' })).toEqual([line('u', '2027-04-01')]);
    expect(docs()).toEqual([LIST_UPCOMING_EVENTS]);
  });

  it('applies the range without view brief too, keeping Vibo\'s page shape', async () => {
    const a = ev('a', '2027-04-10');
    serve({ upcoming: [a, ev('b', '2027-04-11'), ev('c', '2027-05-01'), ev('x')] });
    const res = await harness.callTool('vibo_list_events', { start: '2027-04-10', end: '2027-04-11', limit: 1 });
    expect(parseToolResult(res)).toEqual({ events: [a], next: { skip: 1, limit: 1 }, totalCount: 2, undatedCount: 1 });
  });

  it('refuses an end before the start and a malformed day, without calling Vibo', async () => {
    expect((await harness.callTool('vibo_list_events', { start: '2027-04-12', end: '2027-04-10' })).isError).toBe(true);
    expect((await harness.callTool('vibo_list_events', { start: '04/12/2027' })).isError).toBe(true);
    expect(gql).not.toHaveBeenCalled();
  });
});
