import '@testing-library/jest-dom/vitest';
import type { AxeMatchers } from 'vitest-axe/matchers';

declare module 'vitest' {
  // The type parameter has to match Vitest's own `Assertion<T>`, or TypeScript treats this as a different interface
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
  interface Assertion<T = any> extends AxeMatchers {}
}
