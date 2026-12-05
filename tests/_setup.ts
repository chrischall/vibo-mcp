import { installHomeLeakGuard, isolateStateDir } from '@chrischall/mcp-utils/test';

// Every test gets a temp session file, so nothing reads or writes the
// developer's real ~/.vibo-mcp; the guard fails the run if anything does.
const { realHome } = isolateStateDir({
  prefix: 'vibo-mcp-test-',
  env: { VIBO_SESSION_FILE: (d) => `${d}/session.json` },
});
installHomeLeakGuard({ home: realHome, stateDirs: ['.vibo-mcp'], removeCreated: true });
