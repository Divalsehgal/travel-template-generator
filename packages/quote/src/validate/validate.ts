import type { Agency, ProjectCreate } from '../types';

export type Errors<T> = Partial<Record<keyof T, string>>;

const digits = (s: string) => s.replaceAll(/\D/g, '');
const isEmail = (s: string) => {
  const at = s.indexOf('@');
  return at > 0 && s.indexOf('.', at) > at + 1 && !s.includes(' ') && !s.endsWith('.');
};
// The shape of a GSTIN: 2 digits, 5 letters, 4 digits, a letter, a letter or digit, a literal Z, a letter or digit.
// Every quantifier is bounded, so this can not backtrack badly.
const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/;
const isGstin = (s: string) => GSTIN.test(s);

export function validateAgency(a: Agency): Errors<Agency> {
  const errors: Errors<Agency> = {};
  if (!a.name.trim()) errors.name = 'Enter your agency name';
  if (a.phone && digits(a.phone).length < 10) errors.phone = 'Enter a phone number with at least 10 digits';
  if (a.email && !isEmail(a.email.trim())) errors.email = 'Enter a valid email address';
  if (a.gstin && !isGstin(a.gstin.trim().toUpperCase())) errors.gstin = 'A GSTIN has 15 characters, for example 02ABCDE1234F1Z5';
  if (!(a.gstPct >= 0 && a.gstPct <= 28)) errors.gstPct = 'GST is between 0 and 28';
  if (!(a.advancePct >= 0 && a.advancePct <= 100)) errors.advancePct = 'Advance is between 0 and 100';
  if (!(a.validDays >= 1 && a.validDays <= 90)) errors.validDays = 'Choose 1 to 90 days';
  return errors;
}

export function validatePackage(p: ProjectCreate): Errors<ProjectCreate> {
  const errors: Errors<ProjectCreate> = {};
  if (!p.title.trim()) errors.title = 'Give the trip a name';
  if (p.price !== undefined && !(p.price >= 0)) errors.price = 'The price can not be negative';
  if (!p.itinerary.some((d) => d.title.trim())) errors.itinerary = 'Add at least one day';
  return errors;
}

export const hasErrors = (errors: object) => Object.keys(errors).length > 0;
export const hasPhoneNumber = (phone: string) => digits(phone).length >= 10;
