// A length or time written out as a number. Spacing, size, type and motion come from var(--token) or a Tailwind scale class.
const RAW_UNIT = String.raw`/(?<![\w-])-?\d*\.?\d+(px|rem|em|ms|s|vw|vh|svh|dvh|ch)\b/`;
const TOKEN_PROPERTIES =
  '/^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left|width|height|min-width|min-height|max-width|max-height|font-size|letter-spacing|border-radius|box-shadow|text-shadow|transition|transition-duration|transition-delay|animation|animation-duration|flex-basis)(-.*)?$/';

const strict = {
  'color-no-hex': true,
  'color-named': 'never',
  'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch'],
  'declaration-property-value-disallowed-list': { [TOKEN_PROPERTIES]: [RAW_UNIT], 'font-family': [String.raw`/^(?!var\(|inherit)/`] },
  'declaration-no-important': true,
};

export default {
  extends: ['stylelint-config-standard', 'stylelint-config-recess-order'],
  ignoreFiles: ['**/node_modules/**', '**/.next/**', '**/coverage/**', 'graphify-out/**', 'packages/tokens/src/*.css'],
  rules: {
    ...strict,
    'selector-class-pattern': null,
    'at-rule-no-unknown': [true, { ignoreAtRules: ['theme', 'utility', 'variant', 'custom-variant', 'source', 'plugin', 'config', 'apply'] }],
    // Tailwind at-rules hold class lists, which the CSS grammar does not know
    'at-rule-prelude-no-invalid': [true, { ignoreAtRules: ['apply', 'source', 'utility', 'custom-variant', 'theme'] }],
    'custom-property-pattern': null,
    'declaration-block-no-redundant-longhand-properties': null,
    'import-notation': null,
  },
};
