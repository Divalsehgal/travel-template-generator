import { workspaceConfig } from '../../vitest.shared';

export default workspaceConfig({
  alias: { '@': new URL('src', import.meta.url).pathname },
  coverage: {
    exclude: [
      // Thin route wiring; the pages it renders are covered by the SSR tests
      'src/app/**',
      'src/test/**',
      // Firebase, Cloudinary and canvas code: needs a live backend or a real browser, so it is not unit tested here
      'src/features/**',
      'src/hooks/**',
      'src/contexts/**',
      'src/config/**',
      'src/types/**',
      'src/data/**',
      'src/utils/**',
      'src/components/ImageCropper/**',
      'src/components/ImageUpload/**',
      // Build-time git lookups are covered in seo/git.test.ts; the script is exercised by `npm run build`
      'scripts/**',
    ],
  },
});
