// End-to-end boot guard: the REAL built artifacts answer tools/list — exactly
// what an MCP host does at install time — the bundle with no node_modules, the
// npm bin with them, and both with no credentials (the config error is
// deferred to the first tool call).
import { join } from 'node:path';
import { defineServerBootSuite } from '@chrischall/mcp-utils/test';

defineServerBootSuite({
  root: join(import.meta.dirname, '..'),
  // A floor, not an exact count: tools added on other branches must not break it.
  minTools: 39,
  mustInclude: ['vibo_healthcheck'],
  blankEnv: ['VIBO_EMAIL', 'VIBO_PASSWORD', 'VIBO_ACCESS_TOKEN', 'VIBO_REFRESH_TOKEN'],
});
