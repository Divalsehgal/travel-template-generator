import { writeFileSync } from 'node:fs';
import { tailwindCss, tokensCss } from '../src/css.ts';

const out = (name: string) => new URL(`../src/${name}`, import.meta.url);
writeFileSync(out('tokens.css'), tokensCss());
writeFileSync(out('tailwind.css'), tailwindCss());
console.log('Wrote tokens.css and tailwind.css');
