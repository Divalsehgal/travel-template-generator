// The Firebase emulators the e2e build talks to. Project ids starting "demo-" can never reach a real project.
export const PROJECT = 'demo-parao';
const AUTH = 'http://127.0.0.1:9099';
const FIRESTORE = 'http://127.0.0.1:8080';

/** Empties both emulators, so every run starts from a brand new agent with no data. */
export async function resetEmulators(): Promise<void> {
  const res = await Promise.all([
    fetch(`${FIRESTORE}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' }),
    fetch(`${AUTH}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' }),
  ]);
  for (const r of res) if (!r.ok) throw new Error(`Could not reset the emulators (${r.status}). Is \`npm run e2e\` running them?`);
}

export const AGENT = { name: 'Asha Negi', email: 'asha@trails.test' };
