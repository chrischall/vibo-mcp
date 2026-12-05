// The publish-time invariants that otherwise only fail once a tag exists:
// package.json, plugin.json (`mcpServers`, not `mcp`), .mcp.json, server.json,
// manifest.json schema, the manifest's tool roster and the release-please
// version-bearing files.
import { describe, it, expect, beforeAll } from 'vitest';
import { join } from 'node:path';
import {
  checkManifestRoster,
  checkPackaging,
  checkReleaseFiles,
  listBundleTools,
  type ListedTool,
} from '@chrischall/mcp-utils/test';

const root = join(import.meta.dirname, '..');

let tools: ListedTool[];
beforeAll(async () => {
  tools = await listBundleTools({ root });
}, 120_000);

describe('packaging', () => {
  it('package.json, plugin.json, .mcp.json, server.json and manifest.json are publishable', () => {
    expect(checkPackaging({ root })).toEqual([]);
  });

  it('manifest.json#tools names exactly the served tools', () => {
    expect(checkManifestRoster({ root, registered: tools })).toEqual([]);
  });

  it('every version-bearing file is registered with release-please and agrees', () => {
    expect(checkReleaseFiles({ root, versionFiles: ['src/version.ts'] })).toEqual([]);
  });
});
