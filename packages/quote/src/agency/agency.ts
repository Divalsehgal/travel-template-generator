import type { Agency } from '../types';

export const DEFAULT_AGENCY: Agency = {
  name: '',
  color: '#1f4d3a',
  phone: '',
  email: '',
  website: '',
  gstPct: 5,
  advancePct: 25,
  validDays: 7,
  exclusions: 'Travel to the starting point\nPersonal expenses and tips\nAnything not listed under included',
  terms: 'Rates are per person on a sharing basis.\nThe slot is held once the advance is received.\nThe advance is non-refundable within 15 days of departure.',
};
