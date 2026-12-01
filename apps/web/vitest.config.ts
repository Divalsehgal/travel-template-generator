import { workspaceConfig } from '../../vitest.shared';

export default workspaceConfig({
  alias: { '@': new URL('src', import.meta.url).pathname },
  coverage: {
    // Type-only modules have no runtime code. Build scripts run as CLIs and are exercised by `npm run build`.
    exclude: ['src/test/**', 'src/types/**', 'src/**/types.ts', 'scripts/**'],
  },
});
