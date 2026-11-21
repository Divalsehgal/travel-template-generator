import { workspaceConfig } from '../../vitest.shared';

export default workspaceConfig({ coverage: { exclude: ['src/css.d.ts'] } });
