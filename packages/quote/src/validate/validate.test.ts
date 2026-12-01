import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENCY } from '../agency';
import { hasErrors, hasPhoneNumber, validateAgency, validatePackage } from './validate';
import type { Agency, ProjectCreate } from '../types';

const agency = (over: Partial<Agency> = {}): Agency => ({ ...DEFAULT_AGENCY, name: 'Himalayan Trails', ...over });
const pkg = (over: Partial<ProjectCreate> = {}): ProjectCreate => ({
  title: 'Triund',
  price: 6500,
  itinerary: [{ title: 'Day one' }],
  inclusions: [],
  ...over,
});

describe('validateAgency', () => {
  it('accepts a complete, sensible agency', () => {
    expect(validateAgency(agency({ phone: '+91 98765 43210', email: 'hi@trails.in', gstin: '02ABCDE1234F1Z5' }))).toEqual({});
  });

  it('accepts an agency with only a name, since contact details are optional', () => {
    expect(hasErrors(validateAgency(agency()))).toBe(false);
  });

  it('needs a name', () => {
    expect(validateAgency(agency({ name: '  ' })).name).toBeDefined();
  });

  it('checks the phone has ten digits when one is given', () => {
    expect(validateAgency(agency({ phone: '12345' })).phone).toBeDefined();
    expect(validateAgency(agency({ phone: '98765 43210' })).phone).toBeUndefined();
  });

  it.each([['no-at-sign'], ['@nolocal.com'], ['a@b'], ['a@b.'], ['a b@c.com']])('rejects the email %j', (email) => {
    expect(validateAgency(agency({ email })).email).toBeDefined();
  });

  it.each([
    ['02abcde1234f1z5', true],
    ['02ABCDE1234F1Z5', true],
    ['02ABCDE1234F1X5', false],
    ['2ABCDE1234F1Z5', false],
    ['02ABCDE12345F1Z', false],
    ['02ABCDE1234F1Z5!', false],
    ['02ABCD11234F1Z5', false],
  ])('checks the GSTIN %j', (gstin, ok) => {
    expect(validateAgency(agency({ gstin })).gstin === undefined).toBe(ok);
  });

  it('keeps GST, advance and validity inside sensible ranges', () => {
    const errors = validateAgency(agency({ gstPct: 40, advancePct: 101, validDays: 0 }));
    expect(Object.keys(errors).sort()).toEqual(['advancePct', 'gstPct', 'validDays']);
    expect(hasErrors(validateAgency(agency({ gstPct: 28, advancePct: 0, validDays: 90 })))).toBe(false);
  });
});

describe('validatePackage', () => {
  it('accepts a named package with a priced day', () => {
    expect(validatePackage(pkg())).toEqual({});
  });

  it('allows the price to be left blank', () => {
    expect(validatePackage(pkg({ price: undefined }))).toEqual({});
  });

  it('needs a title, a non-negative price and at least one named day', () => {
    expect(Object.keys(validatePackage(pkg({ title: '', price: -1, itinerary: [{ title: ' ' }] }))).sort()).toEqual(['itinerary', 'price', 'title']);
  });
});

describe('hasPhoneNumber', () => {
  it('needs ten digits, ignoring spaces and symbols', () => {
    expect(hasPhoneNumber('+91 98765-43210')).toBe(true);
    expect(hasPhoneNumber('98765')).toBe(false);
  });
});
