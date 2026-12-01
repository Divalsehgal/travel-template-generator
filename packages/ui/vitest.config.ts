import { workspaceConfig } from '../../vitest.shared';

export default workspaceConfig({ coverage: { exclude: ['src/types/**', 'src/test/**'] } });
