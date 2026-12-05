import { mintMeta } from '@chrischall/mcp-utils/mint';

/**
 * Context-group hints (`_meta.mint`, mcp-host's mint-hint contract). Every
 * Vibo tool is in the `family` group; `vibo_healthcheck` carries no hint and
 * so joins no group. The shape and vocabulary live in mcp-utils' `mint`
 * module.
 */
export const familyMeta = mintMeta('family');
