import { SessionStore, resolveStateFile } from '@chrischall/mcp-utils/session';

// Where a browser-captured token pair is persisted so it survives MCP restarts.
// Override with VIBO_SESSION_FILE (used by tests); otherwise
// <MCP_DATA_DIR | HOME>/.vibo-mcp/session.json, so a hosted child keeps it on
// its persistent data dir. Backed by mcp-utils
// SessionStore: 0600 file in a 0700 dir, on-disk JSON array of records, and a
// `.corrupt` backup on parse failure. Vibo persists exactly one token pair, so
// the store holds a single record under a fixed key; a stale pre-migration
// file (a bare {accessToken,...} object) degrades gracefully to "no session".

export interface ViboSession {
  accessToken: string;
  refreshToken: string | null;
  /**
   * Which configured (env / .mcp.json / manifest) token pair this session was
   * rotated from — a one-way hash, never the token itself. Absent for a
   * browser-captured session. Lets a restart with the SAME pasted pair resume
   * from the rotated tokens, while a newly pasted pair still wins.
   */
  lineage?: string;
}

const SESSION_KEY = 'vibo';

interface StoredSession extends Record<string, unknown> {
  key: string;
  accessToken: string;
  refreshToken: string | null;
  lineage?: string;
}

// Constructed per call (it re-reads disk) so VIBO_SESSION_FILE is honored
// dynamically, matching the previous read-env-on-every-call behaviour.
function openStore(): SessionStore<StoredSession> {
  return new SessionStore<StoredSession>({
    filePath: resolveStateFile({ envVar: 'VIBO_SESSION_FILE', subdir: '.vibo-mcp', fileName: 'session.json' }),
    keyOf: (s) => (typeof s.key === 'string' && s.key ? s.key : SESSION_KEY),
    normalizeKey: (k) => k, // fixed single key — no origin normalization
  });
}

/** Load a previously-captured session, or null if none / unreadable. */
export function loadSession(): ViboSession | null {
  try {
    const rec = openStore().get(SESSION_KEY);
    if (rec && typeof rec.accessToken === 'string' && rec.accessToken) {
      return {
        accessToken: rec.accessToken,
        refreshToken: typeof rec.refreshToken === 'string' ? rec.refreshToken : null,
        ...(typeof rec.lineage === 'string' && rec.lineage ? { lineage: rec.lineage } : {}),
      };
    }
    return null;
  } catch {
    return null;
  }
}

/** Persist a captured/refreshed token pair (0600 file in a 0700 dir). */
export function saveSession(session: ViboSession): void {
  openStore().add({
    key: SESSION_KEY,
    accessToken: session.accessToken,
    refreshToken: session.refreshToken ?? null,
    ...(session.lineage ? { lineage: session.lineage } : {}),
  });
}

/** Remove any persisted session. */
export function clearSession(): void {
  try {
    openStore().remove(SESSION_KEY);
  } catch {
    // best-effort
  }
}
