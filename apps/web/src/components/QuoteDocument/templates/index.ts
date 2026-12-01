import { classic } from './classic';
import { sunset } from './sunset';
import type { Template } from './types';

/**
 * To add a template: write a component that takes TemplateProps (see types.ts),
 * then add it here. The contract test in ../index.test.tsx checks it shows every field.
 */
export const TEMPLATES = { classic, sunset } satisfies Record<string, Template>;

export type TemplateId = keyof typeof TEMPLATES;
export const DEFAULT_TEMPLATE: TemplateId = 'classic';

/** An unknown id (a template removed later) falls back, so an old saved quote still renders. */
export const getTemplate = (id?: string): Template => (id && Object.hasOwn(TEMPLATES, id) ? TEMPLATES[id as TemplateId] : TEMPLATES[DEFAULT_TEMPLATE]);
