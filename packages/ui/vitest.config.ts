import { workspaceConfig } from '../../vitest.shared';

export default workspaceConfig({ coverage: { exclude: ['src/css.d.ts', 'src/vitest-axe.d.ts', 'src/test/**'] } });
