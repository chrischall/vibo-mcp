import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/server';
import {
  McpToolError,
  briefDate,
  briefFlat,
  briefLine,
  briefResult,
  briefViewParam,
  briefWindowParams,
  confirmTokenParam,
  isBriefView,
  minifiedResult,
  toolAnnotations,
} from '@chrischall/mcp-utils';
import type { ViboClient } from '../client.js';
import {
  LIST_UPCOMING_EVENTS,
  LIST_HISTORY_EVENTS,
  GET_EVENT,
  JOIN_EVENT_BY_DEEP_LINK,
  JOIN_EVENT_BY_HASH,
  LEAVE_EVENT,
  CREATE_EVENT_CONTACT,
} from '../gql.js';
import { limitSchema, skipSchema, pagination, confirmWrite, CONFIRM_NOTE } from './shared.js';
import { familyMeta } from './hints.js';
import { pageOf } from '../brief.js';
import { eventsInRange } from '../events-range.js';

/** Who writes the text a brief event line carries. */
const EVENT_TITLES_AUTHOR = 'Event titles are written by the event\'s hosts and DJ, not by Vibo.';

/** One event as `title — <YYYY-MM-DD | no date> — <role>, <open|locked>`, ≤ 120 chars. */
export function eventBrief(e: Record<string, unknown>): string {
  const role = briefFlat(e.role) ?? 'member';
  return briefLine(
    { title: briefFlat(e.title), date: briefDate(e.date), status: `${role}, ${e.isLocked === true ? 'locked' : 'open'}` },
    { untitled: '(untitled event)' },
  );
}

export function registerEventTools(server: McpServer, client: ViboClient): void {
  server.registerTool(
    'vibo_list_events',
    {
      description:
        "List the events you're part of (as host or guest). Defaults to upcoming events; pass past:true for events that have already happened. Optionally filter by a search query, or by date with start/end (YYYY-MM-DD, both inclusive, your time zone): a range with no start, or one starting today or earlier, also reads past events unless past is set, and limit/skip then page the matching events.",
      annotations: toolAnnotations({ title: 'List Vibo events', readOnly: true, openWorld: true }),
      _meta: familyMeta('whats-on', {
        canonical: true,
        when: { start: 'start', end: 'end' },
        aliases: ['wedding', 'party', 'event', 'dj', 'vibo', 'music planning', 'reception'],
      }),
      inputSchema: z.object({
        past: z.boolean().optional().describe('Return past events instead of upcoming (default false; with start/end, omit it to let the range decide).'),
        q: z.string().optional().describe('Search events by title.'),
        ...briefWindowParams(),
        limit: limitSchema,
        skip: skipSchema,
        view: briefViewParam(
          ['full'],
          'Without a view, Vibo\'s payload is returned as it arrived. A brief line\'s status is <your role>, <open|locked>.',
        ),
      }),
    },
    async ({ past, q, start, end, limit, skip, view }) => {
      if (start || end) {
        const page = pagination(limit, skip);
        const { matches, undated, checkedOnly } = await eventsInRange(client, { start, end, past, q });
        const events = matches.slice(page.skip, page.skip + page.limit);
        const shownTo = page.skip + events.length;
        const more = shownTo < matches.length;
        if (isBriefView(view)) {
          const header = [
            ...(undated ? [`${undated} event${undated === 1 ? '' : 's'} with no date, not shown`] : []),
            ...(checkedOnly !== undefined ? [`only ${checkedOnly} events were checked for these dates; narrow with q`] : []),
          ];
          return briefResult(events.map(eventBrief), {
            header,
            ...(more ? { total: matches.length } : {}),
            whoWrote: EVENT_TITLES_AUTHOR,
          });
        }
        return minifiedResult({
          events,
          next: more ? { skip: shownTo, limit: page.limit } : null,
          totalCount: matches.length,
          undatedCount: undated,
          ...(checkedOnly !== undefined ? { checkedOnly } : {}),
        });
      }
      const variables = {
        pagination: pagination(limit, skip),
        ...(q ? { filter: { q } } : {}),
      };
      const doc = past ? LIST_HISTORY_EVENTS : LIST_UPCOMING_EVENTS;
      const data = await client.gql<Record<string, unknown>>(doc, variables);
      const page = past ? data.historyEvents : data.upcomingEvents;
      if (isBriefView(view)) {
        const { items, notes } = pageOf(page, 'events', variables.pagination.skip);
        return briefResult(items.map(eventBrief), { ...notes, whoWrote: EVENT_TITLES_AUTHOR });
      }
      return minifiedResult(page);
    },
  );

  server.registerTool(
    'vibo_get_event',
    {
      description:
        'Get full details for one event: title, date/timezone, location, your role, lock status, playlist size, and section/question progress. Use vibo_list_sections for the timeline.',
      annotations: toolAnnotations({ title: 'Get Vibo event', readOnly: true, openWorld: true }),
      _meta: familyMeta('lookup'),
      inputSchema: z.object({
        eventId: z.string().describe('Event id (the _id from vibo_list_events).'),
      }),
    },
    async ({ eventId }) => {
      const data = await client.gql<{ event: unknown }>(GET_EVENT, { eventId });
      return minifiedResult(data.event);
    },
  );

  server.registerTool(
    'vibo_join_event',
    {
      description:
        "Join an event you were invited to, via its share link or hash (e.g. a vibodj.app.link/... URL someone sent you). Returns the joined event's id. " + CONFIRM_NOTE,
      annotations: toolAnnotations({ title: 'Join Vibo event', readOnly: false, destructive: false, openWorld: true }),
      _meta: familyMeta('change'),
      inputSchema: z.object({
        link: z
          .string()
          .describe('The full event share URL (vibodj.app.link/... or web.vibodj.com/...) or the bare join hash.'),
        confirmToken: confirmTokenParam,
      }),
    },
    async (args, ctx) => {
      const { link, confirmToken } = args;
      const isUrl = /^https?:\/\//i.test(link);
      const gate = await confirmWrite(ctx, {
        tool: 'vibo_join_event',
        mutation: 'joinEvent',
        message: 'Review and confirm joining this event:',
        confirmToken,
        args,
        target: link,
        willSend: isUrl ? { deepLink: link } : { hash: link },
      });
      if (gate) return gate;
      if (isUrl) {
        const data = await client.gql<{ joinEventViaDeepLink: { _id: string } }>(JOIN_EVENT_BY_DEEP_LINK, {
          deepLink: link,
        });
        return minifiedResult({ joined: true, eventId: data.joinEventViaDeepLink._id });
      }
      const data = await client.gql<{ joinEventByHash: { _id: string } }>(JOIN_EVENT_BY_HASH, { hash: link });
      return minifiedResult({ joined: true, eventId: data.joinEventByHash._id });
    },
  );

  server.registerTool(
    'vibo_leave_event',
    {
      description: 'Leave an event you previously joined. ' + CONFIRM_NOTE,
      annotations: toolAnnotations({ title: 'Leave Vibo event', readOnly: false, destructive: true, openWorld: true }),
      _meta: familyMeta('change'),
      inputSchema: z.object({
        eventId: z.string().describe('Event id to leave.'),
        confirmToken: confirmTokenParam,
      }),
    },
    async (args, ctx) => {
      const { eventId, confirmToken } = args;
      const gate = await confirmWrite(ctx, {
        tool: 'vibo_leave_event',
        mutation: 'leaveEvent',
        message: 'Review and confirm leaving this event:',
        confirmToken,
        args,
        target: eventId,
        willSend: { eventId },
      });
      if (gate) return gate;
      const data = await client.gql<{ leaveEvent: unknown }>(LEAVE_EVENT, { eventId });
      return minifiedResult({ left: true, eventId, result: data.leaveEvent });
    },
  );

  server.registerTool(
    'vibo_create_event_contact',
    {
      description:
        'Add a contact (host or guest) to an event with their name/email/phone. ' + CONFIRM_NOTE,
      annotations: toolAnnotations({ title: 'Add Vibo event contact', readOnly: false, destructive: true, idempotent: false, openWorld: true }),
      _meta: familyMeta('change'),
      inputSchema: z.object({
        eventId: z.string().describe('Event id.'),
        role: z.enum(['host', 'guest']).describe("The contact's role in the event."),
        email: z.string().email().describe('Contact email (required by Vibo).'),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        phoneCode: z.string().optional().describe('Country calling code, e.g. "1".'),
        phoneNumber: z.string().optional(),
        confirmToken: confirmTokenParam,
      }),
    },
    async (args, ctx) => {
      const { eventId, role, email, firstName, lastName, phoneCode, phoneNumber, confirmToken } = args;
      const payload: Record<string, unknown> = { role, email };
      if (firstName !== undefined) payload.firstName = firstName;
      if (lastName !== undefined) payload.lastName = lastName;
      if (phoneCode !== undefined) payload.phoneCode = phoneCode;
      if (phoneNumber !== undefined) payload.phoneNumber = phoneNumber;
      if (phoneNumber !== undefined && phoneCode === undefined) {
        throw new McpToolError('phoneCode is required when phoneNumber is provided.', {
          hint: 'Pass phoneCode (e.g. "1") alongside phoneNumber.',
        });
      }
      const gate = await confirmWrite(ctx, {
        tool: 'vibo_create_event_contact',
        mutation: 'createEventContact',
        message: 'Review and confirm adding this event contact:',
        confirmToken,
        args,
        target: eventId,
        willSend: { eventId, payload },
      });
      if (gate) return gate;
      const data = await client.gql<{ createEventContact: unknown }>(CREATE_EVENT_CONTACT, { eventId, payload });
      return minifiedResult(data.createEventContact);
    },
  );
}
