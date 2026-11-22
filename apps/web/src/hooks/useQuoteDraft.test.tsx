import { DEFAULT_AGENCY, type Project } from '@parao/quote';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useQuoteDraft } from './useQuoteDraft';

const project = {
  id: 'p1',
  title: 'Triund',
  location: 'McLeodganj',
  duration: '3 Days',
  price: 6500,
  itinerary: [{ title: 'Day one' }],
  inclusions: ['Guide'],
} as Project;
const agency = { ...DEFAULT_AGENCY, name: 'Trails', gstPct: 12, advancePct: 30, validDays: 10 };

describe('useQuoteDraft', () => {
  it('starts from the package price and the agency defaults', () => {
    const { result } = renderHook(() => useQuoteDraft(project, agency));
    expect(result.current.draft).toMatchObject({
      name: '',
      pax: 2,
      rate: 6500,
      gstPct: 12,
      advancePct: 30,
      validDays: 10,
      exclusions: agency.exclusions,
      terms: agency.terms,
    });
  });

  it('starts at zero when the package has no price', () => {
    const { result } = renderHook(() => useQuoteDraft({ ...project, price: undefined }, agency));
    expect(result.current.draft.rate).toBe(0);
  });

  it('builds the quote data the preview and the saved record share', () => {
    const { result } = renderHook(() => useQuoteDraft(project, agency));
    act(() => {
      result.current.set('name', 'Aarav');
      result.current.set('phone', '9876543210');
      result.current.set('startDate', '2026-12-12');
    });
    const { data } = result.current;
    expect(data.customer).toEqual({ name: 'Aarav', phone: '9876543210' });
    expect(data.startDate).toBe('2026-12-12');
    expect(data.trip).toEqual({
      title: 'Triund',
      location: 'McLeodganj',
      duration: '3 Days',
      image: undefined,
      itinerary: project.itinerary,
      inclusions: ['Guide'],
    });
    expect(data.agency).toBe(agency);
  });

  it('leaves the start date out until one is chosen', () => {
    const { result } = renderHook(() => useQuoteDraft(project, agency));
    expect(result.current.data.startDate).toBeUndefined();
  });

  it('numbers the quote by date and works out validity and the total', () => {
    const { result } = renderHook(() => useQuoteDraft(project, agency));
    expect(result.current.data.number).toMatch(/^Q-\d{6}-\d{3}$/);
    const days = (new Date(result.current.data.validTill).getTime() - new Date(result.current.data.createdAt).getTime()) / 86_400_000;
    expect(days).toBe(10);
    expect(result.current.total).toBeCloseTo(6500 * 2 * 1.12);
  });

  it('keeps the same number while the form is edited', () => {
    const { result } = renderHook(() => useQuoteDraft(project, agency));
    const first = result.current.data.number;
    act(() => result.current.set('pax', 5));
    expect(result.current.data.number).toBe(first);
  });
});
