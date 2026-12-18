import { describe, it, expect, vi, afterAll, afterEach, beforeEach } from 'vitest';
import type { McpServer } from '@modelcontextprotocol/server';
import {
  createTestHarness,
  expectCanonicalReadContract,
  expectMintHintContract,
  listRegisteredTools,
  mintHintReport,
  textOf,
  type ListedTool,
} from '@chrischall/mcp-utils/test';
import { client } from '../src/client.js';
import { LIST_UPCOMING_EVENTS, LIST_HISTORY_EVENTS, GET_NOTIFICATIONS } from '../src/gql.js';
import { registerProfileTools } from '../src/tools/profile.js';
import { registerEventTools } from '../src/tools/events.js';
import { registerSectionTools } from '../src/tools/sections.js';
import { registerSongTools } from '../src/tools/songs.js';
import { registerPlaylistTools } from '../src/tools/playlists.js';
import { registerNotificationTools } from '../src/tools/notifications.js';
import { registerQuestionTools } from '../src/tools/questions.js';
import { registerSongManagementTools } from '../src/tools/song-management.js';
import { registerCommentTools } from '../src/tools/comments.js';
import { registerIdeasTools } from '../src/tools/ideas.js';
import { registerImportTools } from '../src/tools/imports.js';
import { registerCollaborationTools } from '../src/tools/collaboration.js';
import { registerSectionEditTools } from '../src/tools/section-edit.js';
import { registerSectionManageTools } from '../src/tools/section-manage.js';
import { registerUploadTools } from '../src/tools/uploads.js';
import { registerSessionTools } from '../src/tools/session.js';

/**
 * Context-group hints (`_meta.mint`, mcp-host spec 2026-11-03 D4), asserted
 * against the SERVED tool list — what a host reads — for every registrar
 * `src/index.ts` wires, so a new tool cannot skip the decision.
 */
const REGISTRARS = [
  registerProfileTools, registerEventTools, registerSectionTools, registerSongTools,
  registerPlaylistTools, registerNotificationTools, registerQuestionTools, registerSongManagementTools,
  registerCommentTools, registerIdeasTools, registerImportTools, registerCollaborationTools,
  registerSectionEditTools, registerSectionManageTools, registerUploadTools, registerSessionTools,
];

/** The intent every tool declares — this table is the assertion. */
const EXPECTED_INTENT: Record<string, string> = {
  vibo_get_me: 'lookup',
  vibo_list_events: 'whats-on',
  vibo_get_event: 'lookup',
  vibo_join_event: 'change',
  vibo_leave_event: 'change',
  vibo_create_event_contact: 'change',
  vibo_list_sections: 'lookup',
  vibo_get_section_songs: 'lookup',
  vibo_search_songs: 'lookup',
  vibo_add_song_to_section: 'change',
  vibo_toggle_song_like: 'change',
  vibo_get_playlists: 'lookup',
  vibo_get_playlist_songs: 'lookup',
  vibo_export_event_to_spotify: 'other',
  vibo_export_event_to_apple_music: 'other',
  vibo_list_notifications: 'whats-new',
  vibo_get_notifications_count: 'whats-new',
  vibo_mark_notifications_read: 'change',
  vibo_list_section_questions: 'lookup',
  vibo_answer_question: 'change',
  vibo_remove_song_from_section: 'change',
  vibo_update_song: 'change',
  vibo_move_song: 'change',
  vibo_reorder_songs: 'change',
  vibo_comment_on_song: 'send',
  vibo_delete_song_comment: 'change',
  vibo_comment_on_section: 'send',
  vibo_delete_section_comment: 'change',
  vibo_list_section_song_ideas: 'lookup',
  vibo_list_song_ideas_songs: 'lookup',
  vibo_import_playlist_to_section: 'change',
  vibo_list_event_users: 'lookup',
  vibo_invite_users: 'send',
  vibo_change_user_role: 'change',
  vibo_remove_user: 'change',
  vibo_update_section: 'change',
  vibo_create_section: 'change',
  vibo_delete_section: 'change',
  vibo_reorder_sections: 'change',
  vibo_set_profile_photo: 'change',
  vibo_upload_slots: 'other',
  vibo_capture_session: 'other',
};

const gql = vi.spyOn(client, 'gql').mockResolvedValue(undefined as never);
let harness: Awaited<ReturnType<typeof createTestHarness>>;
let served: ListedTool[] | undefined;

beforeEach(() => {
  gql.mockClear();
  gql.mockResolvedValue(undefined as never);
  // briefDate reads an instant as a date in the USER's zone; pin it so the lines are stable.
  vi.stubEnv('MCP_USER_TZ', 'UTC');
});
afterEach(() => { vi.unstubAllEnvs(); });
afterAll(async () => { if (harness) await harness.close(); });

async function tools(): Promise<void> {
  harness ??= await createTestHarness((server) => { for (const r of REGISTRARS) r(server, client); });
}

async function listed(): Promise<ListedTool[]> {
  served ??= await listRegisteredTools(REGISTRARS.map((r) => (server: McpServer) => r(server, client)));
  return served;
}


describe('_meta.mint on tools/list', () => {
  it('every hint meets the host contract: one family domain, a hint on every tool but the healthcheck', async () => {
    expectMintHintContract(await listed(), { prefix: 'vibo', domain: 'family' });
  });

  it('declares the intent table for every served tool, so a new tool cannot skip the decision', async () => {
    const byIntent: Record<string, string[]> = {};
    for (const [name, intent] of Object.entries(EXPECTED_INTENT)) (byIntent[intent] ??= []).push(name);
    const report = mintHintReport(await listed(), { prefix: 'vibo', domain: 'family' });
    const sorted = (r: Record<string, string[]>) =>
      Object.fromEntries(
        Object.entries(r)
          .map(([k, v]): [string, string[]] => [k, [...v].sort()])
          .sort(([a], [b]) => a.localeCompare(b)),
      );
    expect(sorted(report.byIntent)).toEqual(sorted(byIntent));
    expect(report.missing).toEqual([]);
  });

  it('the healthcheck joins no group', async () => {
    const hc = (await listed()).find((t) => t.name === 'vibo_healthcheck');
    expect(hc).toBeDefined();
    expect(hc!._meta?.mint).toBeUndefined();
  });

  it('marks exactly one canonical read per intent: events for whats-on, notifications for whats-new, each with a brief view', async () => {
    const report = mintHintReport(await listed(), { prefix: 'vibo', domain: 'family' });
    expect([...report.canonical].sort()).toEqual(['vibo_list_events', 'vibo_list_notifications']);
    for (const name of report.canonical) {
      const t = (await listed()).find((x) => x.name === name)!;
      const props = (t.inputSchema as { properties?: Record<string, { enum?: unknown[] }> }).properties ?? {};
      expect(props.view?.enum, name).toContain('brief');
      const m = (t._meta as { mint: Record<string, unknown> }).mint;
      expect(m.subject, name).toBeUndefined();
      expect((m.aliases as string[]).length, name).toBeGreaterThan(0);
    }
  });
});

describe('canonical read decisions', () => {
  it('events are ranged by start/end; notifications stand: unread or latest, whatever the window', async () => {
    expectCanonicalReadContract(await listed(), {
      vibo_list_events: 'ranged',
      vibo_list_notifications: 'standing',
    });
    const events = (await listed()).find((t) => t.name === 'vibo_list_events')!;
    expect((events._meta as { mint: { when?: unknown } }).mint.when).toEqual({ start: 'start', end: 'end' });
  });
});

type Envelope = { untrusted_content: boolean; note: string; data: string[] };

describe('vibo_list_events view: brief', () => {
  it('dates an instant in the user\'s zone, not UTC (the brief contract\'s YYYY-MM-DD)', async () => {
    await tools();
    vi.stubEnv('MCP_USER_TZ', 'America/New_York');
    gql.mockResolvedValue({
      upcomingEvents: { events: [{ title: 'Late Party', date: '2027-04-11T02:00:00.000Z', role: 'host' }], totalCount: 1 },
    });
    const out = JSON.parse(textOf(await harness.callTool('vibo_list_events', { view: 'brief' }))) as Envelope;
    expect(out.data).toEqual(['Late Party — 2027-04-10 — host, open']);
  });

  it('notes nothing on the last page of a skipped listing', async () => {
    await tools();
    gql.mockResolvedValue({ upcomingEvents: { events: [{ title: 'Last', date: '2027-01-01', role: 'host' }], totalCount: 3 } });
    const out = JSON.parse(textOf(await harness.callTool('vibo_list_events', { view: 'brief', skip: 2 }))) as Envelope;
    expect(out.data).toEqual(['Last — 2027-01-01 — host, open']);
  });

  it('answers one enveloped line per event, title — date — status, each ≤ 120 chars', async () => {
    await tools();
    gql.mockResolvedValue({
      upcomingEvents: {
        events: [
          { _id: 'e1', title: 'Spring Gala', date: '2027-04-10T23:00:00.000Z', role: 'host', isLocked: false },
          { _id: 'e2', title: 'x'.repeat(200), date: 1807488000000, role: 'guest', isLocked: true },
          { _id: 'e3', title: '', role: 'host' },
        ],
        totalCount: 3,
      },
    });
    const out = JSON.parse(textOf(await harness.callTool('vibo_list_events', { view: 'brief' }))) as Envelope;
    expect(gql).toHaveBeenCalledWith(LIST_UPCOMING_EVENTS, { pagination: { skip: 0, limit: 20 } });
    expect(out.untrusted_content).toBe(true);
    expect(out.note).toMatch(/hosts/i);
    expect(out.data[0]).toBe('Spring Gala — 2027-04-10 — host, open');
    expect(out.data[1]).toMatch(/^x+… — 2027-04-12 — guest, locked$/);
    expect(out.data[2]).toBe('(untitled event) — no date — host, open');
    for (const line of out.data) expect(line.length).toBeLessThanOrEqual(120);
    expect(out.data).toHaveLength(3);
  });

  it('escapes a host title that starts with "-- " so it cannot read as a note', async () => {
    await tools();
    gql.mockResolvedValue({
      upcomingEvents: {
        events: [
          { title: '-- none', date: '2027-01-01', role: 'host' },
          { title: `-- ${'y'.repeat(200)}`, date: '2027-01-02', role: 'guest' },
          { title: '--not a note', date: '2027-01-03', role: 'host' },
        ],
        totalCount: 3,
      },
    });
    const out = JSON.parse(textOf(await harness.callTool('vibo_list_events', { view: 'brief' }))) as Envelope;
    expect(out.data[0]).toBe('\\-- none — 2027-01-01 — host, open');
    expect(out.data[1]).toMatch(/^\\-- y+… — 2027-01-02 — guest, open$/);
    expect(out.data[1].length).toBeLessThanOrEqual(120);
    expect(out.data[2]).toBe('--not a note — 2027-01-03 — host, open');
    for (const line of out.data) expect(line.startsWith('-- ')).toBe(false);
  });

  it('escapes a host title that starts with a backslash, since the gateway strips one from every item', async () => {
    await tools();
    gql.mockResolvedValue({
      upcomingEvents: { events: [{ title: '\\-- none', date: '2027-01-01', role: 'host' }], totalCount: 1 },
    });
    const out = JSON.parse(textOf(await harness.callTool('vibo_list_events', { view: 'brief' }))) as Envelope;
    expect(out.data).toEqual(['\\\\-- none — 2027-01-01 — host, open']);
  });

  it('cuts the WHOLE line to ≤ 120 chars, title first, even when the status is long', async () => {
    await tools();
    gql.mockResolvedValue({
      upcomingEvents: { events: [{ title: 'Spring Gala Reception', date: '2027-04-10', role: 'r'.repeat(200) }], totalCount: 1 },
    });
    const out = JSON.parse(textOf(await harness.callTool('vibo_list_events', { view: 'brief' }))) as Envelope;
    expect(out.data[0].length).toBeLessThanOrEqual(120);
    expect(out.data[0]).toMatch(/^Spring Gala Reception — 2027-04-10 — r+…$/);
  });

  it('notes a partial page as "-- N of M shown"', async () => {
    await tools();
    gql.mockResolvedValue({
      historyEvents: { events: [{ title: 'Past', date: '2025-01-01', role: 'host' }], next: { skip: 1, limit: 1 }, totalCount: 4 },
    });
    const out = JSON.parse(textOf(await harness.callTool('vibo_list_events', { view: 'brief', past: true, limit: 1 }))) as Envelope;
    expect(gql).toHaveBeenCalledWith(LIST_HISTORY_EVENTS, { pagination: { skip: 0, limit: 1 } });
    expect(out.data).toEqual(['Past — 2025-01-01 — host, open', '-- 1 of 4 shown']);
  });

  it('notes "-- more" when a next page exists but no total is given', async () => {
    await tools();
    gql.mockResolvedValue({ upcomingEvents: { events: [{ title: 'A', role: 'host' }], next: { skip: 1, limit: 1 } } });
    const out = JSON.parse(textOf(await harness.callTool('vibo_list_events', { view: 'brief', limit: 1 }))) as Envelope;
    expect(out.data.at(-1)).toBe('-- more');
  });

  it('answers "-- none" for no events', async () => {
    await tools();
    gql.mockResolvedValue({ upcomingEvents: { events: [], totalCount: 0 } });
    const out = JSON.parse(textOf(await harness.callTool('vibo_list_events', { view: 'brief' }))) as Envelope;
    expect(out.data).toEqual(['-- none']);
  });

  it('keeps the payload as-is without a view', async () => {
    await tools();
    const page = { upcomingEvents: { events: [{ _id: 'e1', title: 'A' }], totalCount: 1 } };
    gql.mockResolvedValue(page);
    expect(JSON.parse(textOf(await harness.callTool('vibo_list_events', {})))).toEqual(page.upcomingEvents);
  });
});

describe('vibo_list_notifications view: brief', () => {
  it('answers one enveloped line per notification, header — date — read state', async () => {
    await tools();
    gql.mockResolvedValue({
      getNotifications: {
        notifications: [
          { _id: 'n1', header: 'New song added', body: 'b', isRead: false, createdAt: '2026-11-01T10:00:00.000Z' },
          { _id: 'n2', body: 'Only a body', isRead: true },
        ],
        totalCount: 2,
      },
    });
    const out = JSON.parse(textOf(await harness.callTool('vibo_list_notifications', { view: 'brief' }))) as Envelope;
    expect(gql).toHaveBeenCalledWith(GET_NOTIFICATIONS, { pagination: { skip: 0, limit: 20 } });
    expect(out.untrusted_content).toBe(true);
    expect(out.data).toEqual([
      'New song added — 2026-11-01 — unread',
      'Only a body — no date — read',
    ]);
  });

  it('escapes a notification header that starts with "-- "', async () => {
    await tools();
    gql.mockResolvedValue({ getNotifications: { notifications: [{ header: '-- 1 of 9 shown', isRead: true }], totalCount: 1 } });
    const out = JSON.parse(textOf(await harness.callTool('vibo_list_notifications', { view: 'brief' }))) as Envelope;
    expect(out.data).toEqual(['\\-- 1 of 9 shown — no date — read']);
  });

  it('notes a partial page and an empty one', async () => {
    await tools();
    gql.mockResolvedValue({ getNotifications: { notifications: [{ header: 'H', isRead: false }], totalCount: 9 } });
    const partial = JSON.parse(textOf(await harness.callTool('vibo_list_notifications', { view: 'brief', limit: 1 }))) as Envelope;
    expect(partial.data.at(-1)).toBe('-- 1 of 9 shown');
    gql.mockResolvedValue({ getNotifications: { notifications: [], totalCount: 0 } });
    const empty = JSON.parse(textOf(await harness.callTool('vibo_list_notifications', { view: 'brief' }))) as Envelope;
    expect(empty.data).toEqual(['-- none']);
  });
});
