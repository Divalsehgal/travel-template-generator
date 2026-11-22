import { workspaceConfig } from '../../vitest.shared';

// types.ts is only type declarations: there is no runtime code in it to cover
export default workspaceConfig({ coverage: { exclude: ['src/types.ts'] } });
