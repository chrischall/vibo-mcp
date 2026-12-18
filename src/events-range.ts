import { McpToolError, briefDate, inBriefWindow, todayIso, NO_DATE } from '@chrischall/mcp-utils';
import type { ViboClient } from './client.js';
import { LIST_HISTORY_EVENTS, LIST_UPCOMING_EVENTS } from './gql.js';

/**
 * `start`/`end` on vibo_list_events. Vibo's EventsFilterInput has no date
 * field (docs/VIBO-API.md), and the order of its lists is not documented, so
 * a range is applied here: read the whole list(s), keep the events whose
 * printed day is inside.
 */

const PAGE = 100;
/** Pages read per list before giving up and saying so. */
const MAX_PAGES = 10;

type EventItem = Record<string, unknown>;

export interface EventsInRange {
  /** Every matching event, by date. */
  matches: EventItem[];
  /** Events read that have no date, so can be in no range. */
  undated: number;
  /** How many events were checked, set only when a list was not read to its end. */
  checkedOnly?: number;
}

async function readList(
  client: ViboClient,
  past: boolean,
  q: string | undefined,
): Promise<{ events: EventItem[]; complete: boolean }> {
  const events: EventItem[] = [];
  for (let i = 0; i < MAX_PAGES; i++) {
    const data = await client.gql<Record<string, { events?: EventItem[]; next?: unknown; totalCount?: unknown } | undefined>>(
      past ? LIST_HISTORY_EVENTS : LIST_UPCOMING_EVENTS,
      { pagination: { skip: events.length, limit: PAGE }, ...(q ? { filter: { q } } : {}) },
    );
    const page = past ? data?.historyEvents : data?.upcomingEvents;
    const got = page?.events ?? [];
    events.push(...got);
    const more = typeof page?.totalCount === 'number' ? events.length < page.totalCount : page?.next != null;
    if (!more) return { events, complete: true };
    if (got.length === 0) break;
  }
  return { events, complete: false };
}

/**
 * The events inside `start`..`end`. `past` picks one list, as without a range;
 * when it is not given, the past list is read beside the upcoming one if the
 * range starts today or earlier, so "this week" keeps the days already gone,
 * or has no start, which means no lower bound.
 */
export async function eventsInRange(
  client: ViboClient,
  opts: { start?: string; end?: string; past?: boolean; q?: string },
): Promise<EventsInRange> {
  const { start, end, past, q } = opts;
  if (start && end && end < start) {
    throw new McpToolError(`end (${end}) is before start (${start}).`, { hint: 'Both days are inclusive; swap them.' });
  }
  const lists = past !== undefined ? [past] : !start || start <= todayIso() ? [true, false] : [false];
  const read = await Promise.all(lists.map((p) => readList(client, p, q)));
  // An event can be on both lists on its day, or repeat if the list moves between pages.
  const seen = new Set<unknown>();
  const all = read.flatMap((r) => r.events).filter((e) => {
    if (e._id == null) return true;
    if (seen.has(e._id)) return false;
    seen.add(e._id);
    return true;
  });
  const dated = all.map((event) => ({ event, day: briefDate(event.date) }));
  return {
    matches: dated
      .filter(({ day }) => inBriefWindow(day, start, end))
      .sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0))
      .map(({ event }) => event),
    undated: dated.filter(({ day }) => day === NO_DATE).length,
    ...(read.every((r) => r.complete) ? {} : { checkedOnly: all.length }),
  };
}
