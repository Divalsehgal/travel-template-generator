import { describe, expect, it } from 'vitest';
import { addsNumbers, AI_FIELDS, aiDay, aiPrompt, cleanAiText, pushRecents } from './ai';

describe('AI writing rules', () => {
  it('sizes each field: a paragraph by characters, a list by lines', () => {
    expect(AI_FIELDS.dayDetails).toEqual({ kind: 'paragraph', max: 400 });
    expect(AI_FIELDS.terms).toEqual({ kind: 'list', max: 8 });
  });

  it('dates the day in India, so the count resets at Indian midnight', () => {
    expect(aiDay(new Date('2026-12-01T18:29:00Z'))).toBe('2026-12-01');
    expect(aiDay(new Date('2026-12-01T18:31:00Z'))).toBe('2026-12-02');
  });

  it('tells the model to use only the given facts, at the field’s size', () => {
    const { system, user } = aiPrompt('dayDetails', 'rohtang snow point', { trip: 'Manali', location: 'Himachal' });
    expect(system).toMatch(/only the facts/i);
    expect(system).toMatch(/about 300 characters/);
    expect(user).toContain('rohtang snow point');
    expect(user).toContain('Manali');
    expect(user).toContain('Himachal');
    const list = aiPrompt('terms', 'x');
    expect(list.system).toMatch(/one item per line/i);
    expect(list.system).toMatch(/at most 8/);
    expect(list.user).not.toMatch(/context/i);
  });

  it('strips a preamble, quotes and list markers', () => {
    expect(cleanAiText('dayDetails', 'Here is your paragraph:\n"You drive up to Rohtang."')).toBe('You drive up to Rohtang.');
    expect(cleanAiText('terms', '- 50% advance\n2. Balance on arrival\n• No refunds\n\n')).toBe('50% advance\nBalance on arrival\nNo refunds');
    expect(cleanAiText('terms', 'Sure! Here are the terms:\n* Advance 30%')).toBe('Advance 30%');
  });

  it('cuts an overlong answer at the last whole sentence or line', () => {
    const out = cleanAiText('dayDetails', 'One sentence here. '.repeat(30).trim());
    expect(out.length).toBeLessThanOrEqual(400);
    expect(out.endsWith('.')).toBe(true);
    expect(cleanAiText('dayDetails', 'x'.repeat(450))).toHaveLength(400); // no sentence end to cut at
    expect(cleanAiText('terms', Array.from({ length: 12 }, (_, i) => `Line ${i}`).join('\n')).split('\n')).toHaveLength(8);
  });

  it('keeps a guest’s quote free of markdown and stray markers, without eating apostrophes', () => {
    expect(cleanAiText('dayDetails', '- You drive to **Rohtang**.\n- Lunch at a dhaba.')).toBe('You drive to Rohtang. Lunch at a dhaba.');
    expect(cleanAiText('exclusions', "Guides' fees\n__Visa__")).toBe("Guides' fees\nVisa");
  });

  it('spots a number the agent never wrote, the commonest invented fact', () => {
    expect(addsNumbers('rohtang snow point back by 5', 'You head to Rohtang and are back by 5.')).toBe(false);
    expect(addsNumbers('rohtang snow point', 'You leave at 7 am for the 51 km drive.')).toBe(true);
    expect(addsNumbers('50% advance', 'Pay 50% in advance.')).toBe(false);
  });

  it('returns empty for a blank answer', () => {
    expect(cleanAiText('terms', '  \n ')).toBe('');
    expect(cleanAiText('dayDetails', '')).toBe('');
  });
});

describe('recent values', () => {
  it('keeps them newest first, distinct ignoring case, at most 8', () => {
    expect(pushRecents(['Leh', 'Manali'], ['manali'])).toEqual(['manali', 'Leh']);
    expect(pushRecents(undefined, ['  ', undefined, 'Kaza'])).toEqual(['Kaza']);
    expect(
      pushRecents(
        Array.from({ length: 8 }, (_, i) => `v${i}`),
        ['new'],
      ),
    ).toEqual(['new', 'v0', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6']);
  });
});
