import type { BriefNotesOptions } from '@chrischall/mcp-utils';

/**
 * The `view: "brief"` rung the context-group canonical reads answer (mcp-host's
 * consolidated brief-view contract). The line format, escaping, cutting and
 * the untrusted envelope are mcp-utils' (`briefLine`, `briefDate`,
 * `briefResult`); this module only reads Vibo's paging fields.
 */

/** A Vibo list page: its items plus the paging fields Vibo returns beside them. */
export interface BriefPage {
  items: Record<string, unknown>[];
  /** The notes for `briefResult`: `-- N of M shown` from `totalCount`, else `-- more` from `next`. */
  notes: BriefNotesOptions;
}

/**
 * Read a Vibo list page out of its GraphQL envelope (`{ <listKey>: [...],
 * next, totalCount }`). `-- N of M shown` only when Vibo's `totalCount` says
 * more exist past this page (`skip` + shown < total), and `-- more` when a
 * `next` cursor exists but no total was given.
 */
export function pageOf(data: unknown, listKey: string, skip: number): BriefPage {
  const d = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>;
  const raw = Array.isArray(d[listKey]) ? (d[listKey] as unknown[]) : [];
  const items = raw.map((i) => (i && typeof i === 'object' ? (i as Record<string, unknown>) : {}));
  const total = typeof d.totalCount === 'number' ? d.totalCount : undefined;
  const notes: BriefNotesOptions =
    total !== undefined
      ? skip + items.length < total ? { total } : {}
      : { more: d.next !== null && d.next !== undefined };
  return { items, notes };
}
