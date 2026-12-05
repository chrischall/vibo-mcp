import { describe, it, expect, afterAll } from 'vitest';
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
import { client } from '../src/client.js';
import { createTestHarness } from './helpers.js';
import { annotationProblems, type ListedTool } from '@chrischall/mcp-utils/test';

describe('tool registry', () => {
  let harness: Awaited<ReturnType<typeof createTestHarness>>;
  afterAll(async () => { if (harness) await harness.close(); });

  it('registers exactly the expected 43 tools', async () => {
    harness = await createTestHarness((server) => {
      registerProfileTools(server, client);
      registerEventTools(server, client);
      registerSectionTools(server, client);
      registerSongTools(server, client);
      registerPlaylistTools(server, client);
      registerNotificationTools(server, client);
      registerQuestionTools(server, client);
      registerSongManagementTools(server, client);
      registerCommentTools(server, client);
      registerIdeasTools(server, client);
      registerImportTools(server, client);
      registerCollaborationTools(server, client);
      registerSectionEditTools(server, client);
      registerSectionManageTools(server, client);
      registerUploadTools(server, client);
      registerSessionTools(server, client);
    });

    const names = (await harness.listTools()).map((t) => t.name).sort();
    const expected = [
      'vibo_add_song_to_section',
      'vibo_create_event_contact',
      'vibo_export_event_to_apple_music',
      'vibo_export_event_to_spotify',
      'vibo_get_event',
      'vibo_get_me',
      'vibo_get_notifications_count',
      'vibo_get_playlist_songs',
      'vibo_get_playlists',
      'vibo_get_section_songs',
      'vibo_healthcheck',
      'vibo_join_event',
      'vibo_leave_event',
      'vibo_list_events',
      'vibo_list_notifications',
      'vibo_list_section_questions',
      'vibo_list_sections',
      'vibo_mark_notifications_read',
      'vibo_answer_question',
      'vibo_search_songs',
      'vibo_toggle_song_like',
      // v2 — song management
      'vibo_remove_song_from_section',
      'vibo_update_song',
      'vibo_move_song',
      'vibo_reorder_songs',
      // v2 — comments
      'vibo_comment_on_song',
      'vibo_delete_song_comment',
      'vibo_comment_on_section',
      'vibo_delete_section_comment',
      // v2 — song ideas
      'vibo_list_section_song_ideas',
      'vibo_list_song_ideas_songs',
      // v2 — playlist import
      'vibo_import_playlist_to_section',
      // v3 — collaboration
      'vibo_list_event_users',
      'vibo_invite_users',
      'vibo_change_user_role',
      'vibo_remove_user',
      // v3 — section editing
      'vibo_update_section',
      // section management
      'vibo_create_section',
      'vibo_delete_section',
      'vibo_reorder_sections',
      // uploads
      'vibo_set_profile_photo',
      'vibo_upload_slots',
      // SSO session capture
      'vibo_capture_session',
    ].sort();

    expect(names).toEqual(expected);
  });

  it('meets the fleet annotation contract (boolean hints, declared destructiveHint on writes, no destructive reads)', async () => {
    const { tools } = await harness.client.listTools();
    expect(annotationProblems(tools as ListedTool[])).toEqual([]);
  });

  it('marks every mutating tool as not read-only and gives reads a read-only hint', async () => {
    // Use the underlying SDK client for full tool descriptors (the harness's
    // listTools() convenience returns names only).
    const { tools } = await harness.client.listTools();
    const writeTools = new Set([
      'vibo_add_song_to_section',
      'vibo_toggle_song_like',
      'vibo_join_event',
      'vibo_leave_event',
      'vibo_create_event_contact',
      'vibo_mark_notifications_read',
      'vibo_export_event_to_spotify',
      'vibo_export_event_to_apple_music',
      'vibo_answer_question',
      'vibo_remove_song_from_section',
      'vibo_update_song',
      'vibo_move_song',
      'vibo_reorder_songs',
      'vibo_comment_on_song',
      'vibo_delete_song_comment',
      'vibo_comment_on_section',
      'vibo_delete_section_comment',
      'vibo_import_playlist_to_section',
      'vibo_invite_users',
      'vibo_change_user_role',
      'vibo_remove_user',
      'vibo_update_section',
      'vibo_create_section',
      'vibo_delete_section',
      'vibo_reorder_sections',
      'vibo_set_profile_photo',
      'vibo_capture_session',
    ]);
    for (const t of tools) {
      const readOnly = t.annotations?.readOnlyHint;
      if (writeTools.has(t.name)) expect(readOnly, t.name).toBe(false);
      else expect(readOnly, t.name).toBe(true);
    }
  });

  // `destructiveHint` DEFAULTS TO TRUE in the spec whenever `readOnlyHint` is
  // false, so a write that simply forgets to declare it is published as
  // destructive and nothing fails. The readOnly check above cannot see that:
  // both a considered `false` and a forgotten one leave `readOnlyHint: false`.
  // This pins the other half, per tool, so a new write tool cannot ship
  // silently alarming.
  it('declares destructiveHint on every write, and only the right ones are destructive', async () => {
    const { tools } = await harness.client.listTools();

    // Reaches another person, spends something with no inverse here, or
    // OVERWRITES what was there (a previous photo, answer, DJ note or song
    // comment cannot be put back once replaced). Comments are notes posted to
    // the DJ/other members (a delete cannot un-read them); marking notifications
    // read, adding an event contact and exporting a Spotify/Apple Music
    // playlist have no inverse tool in this set.
    const destructive = new Set([
      'vibo_answer_question',
      'vibo_comment_on_section',
      'vibo_comment_on_song',
      'vibo_create_event_contact',
      'vibo_export_event_to_apple_music',
      'vibo_export_event_to_spotify',
      'vibo_mark_notifications_read',
      'vibo_set_profile_photo',
      'vibo_update_section',
      'vibo_update_song',
      'vibo_change_user_role',
      'vibo_delete_section',
      'vibo_delete_section_comment',
      'vibo_delete_song_comment',
      'vibo_invite_users',
      'vibo_leave_event',
      'vibo_remove_song_from_section',
      'vibo_remove_user',
    ]);

    for (const t of tools) {
      const { readOnlyHint, destructiveHint } = t.annotations ?? {};
      if (readOnlyHint !== false) {
        expect(destructiveHint, `${t.name} is a read; it should not claim to destroy`).not.toBe(true);
        continue;
      }
      expect(destructiveHint, `${t.name} must SAY whether it destroys — silence means true`).toBeTypeOf('boolean');
      expect(destructiveHint, t.name).toBe(destructive.has(t.name));
    }
  });

  // openWorldHint is only emitted when passed; every tool here talks to the
  // Vibo API (or, for capture_session, the browser bridge; for upload_slots,
  // it hands out URLs into the hosted blob store), so all say true.
  it('declares openWorldHint: true on every tool', async () => {
    const { tools } = await harness.client.listTools();
    for (const t of tools) expect(t.annotations?.openWorldHint, t.name).toBe(true);
  });

  // idempotentHint defaults to FALSE, so a write that sets an absolute state
  // must say so for a client to retry it safely; one that adds/sends again on
  // every call says false explicitly.
  it('declares idempotentHint on writes whose repeat is (or is not) harmless', async () => {
    const { tools } = await harness.client.listTools();
    const idempotent = new Set([
      'vibo_mark_notifications_read',
      'vibo_toggle_song_like',
      'vibo_update_section',
      'vibo_update_song',
    ]);
    const notIdempotent = new Set([
      'vibo_comment_on_section',
      'vibo_comment_on_song',
      'vibo_create_event_contact',
      'vibo_create_section',
      'vibo_export_event_to_apple_music',
      'vibo_export_event_to_spotify',
      'vibo_invite_users',
    ]);
    for (const t of tools) {
      const hint = t.annotations?.idempotentHint;
      if (idempotent.has(t.name)) expect(hint, t.name).toBe(true);
      else if (notIdempotent.has(t.name)) expect(hint, t.name).toBe(false);
    }
    const names = new Set(tools.map((t) => t.name));
    for (const n of [...idempotent, ...notIdempotent]) expect(names.has(n), n).toBe(true);
  });
});
