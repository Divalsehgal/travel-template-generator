// Shared by every template. The sheet is paper, so it is pinned to the light theme and never inverts in dark mode.
export const SHEET =
  'mx-auto w-sheet bg-surface font-text text-sm leading-normal text-fg shadow-sheet print:m-0 print:w-auto print:shadow-none [&_li]:py-0.5 [&_li]:break-inside-avoid [&_ul]:m-0 [&_ul]:list-disc [&_ul]:pl-4';
/** The trip facts row: four label/value pairs */
export const FACTS = 'grid grid-cols-4 gap-3 break-inside-avoid [&_dd]:m-0 [&_dd]:font-semibold [&_dt]:text-xs [&_dt]:text-fg-subtle';
export const DAY = 'flex gap-2 border-b border-line py-2 break-inside-avoid';
export const DAY_NUMBER = 'w-17 flex-none font-semibold text-(--accent)';
export const DAY_TEXT = 'mt-0.5 text-fg-subtle';
export const LISTS = 'grid grid-cols-2 gap-6 *:break-inside-avoid';
export const TERMS = 'text-xs text-fg-subtle break-inside-avoid';
export const FOOT = 'mt-4 border-t border-line pt-2 text-xs text-fg-subtle';
export const LOGO = 'size-6 rounded-sm object-cover';
