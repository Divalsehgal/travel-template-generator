// Fictional agency and trips so every screen can be tried without typing anything.
import { DEFAULT_AGENCY } from '../agency';
import { computeTotals } from '../calc';
import type { Agency, ProjectCreate, QuoteData, QuoteRecord, QuoteStatus } from '../types';

export const DEMO_AGENCY: Agency = {
  ...DEFAULT_AGENCY,
  name: 'Himalayan Trails Co.',
  phone: '+91 98765 43210',
  email: 'hello@himalayantrails.example',
  website: 'himalayantrails.example',
  gstin: '02ABCDE1234F1Z5',
  color: '#1f4d3a',
};

const cover = (seed: string) => `https://picsum.photos/seed/${seed}/1200/400`;
const days = (rows: [string, string][]) => rows.map(([title, description]) => ({ title, description }));

/** Demo trips always have a price, so quotes made from them need no fallback */
export const DEMO_PACKAGES: (ProjectCreate & { price: number })[] = [
  {
    title: 'Triund Weekend Trek',
    location: 'McLeodganj, Himachal Pradesh',
    duration: '3 Days / 2 Nights',
    price: 6500,
    image: cover('triund'),
    itinerary: days([
      ['Arrive McLeodganj and walk to Galu Devi', 'Check in, acclimatise and take an evening walk to the temple. Dinner at the guesthouse.'],
      ['Trek to Triund and camp under the ridge', 'A five-hour climb through oak and rhododendron. Tea at the Magic View cafe, sunset from the top.'],
      ['Snowline view and return to McLeodganj', 'Sunrise on the Dhauladhars, breakfast at camp and an easy descent. Tour ends at noon.'],
    ]),
    inclusions: [
      '2 nights stay: 1 guesthouse, 1 tent on sharing',
      'Breakfast and dinner on all days',
      'Trek leader and local guide',
      'Camping gear and sleeping bags',
      'First-aid kit',
    ],
  },
  {
    title: 'Spiti Valley Circuit',
    location: 'Kaza, Spiti, Himachal Pradesh',
    duration: '7 Days / 6 Nights',
    price: 24000,
    image: cover('spiti'),
    itinerary: days([
      ['Shimla to Kalpa', 'Drive along the Sutlej gorge into Kinnaur. Evening view of the Kinner Kailash range.'],
      ['Kalpa to Tabo via Nako', 'Cross into Spiti. Walk around Nako lake and visit the thousand-year-old Tabo monastery.'],
      ['Tabo to Kaza via Dhankar', 'Dhankar fort and lake, then on to Kaza. Rest and acclimatise.'],
      ['Kibber, Chicham bridge and Langza', 'Visit one of the highest villages, the highest suspension bridge and the fossil village.'],
      ['Key Monastery, Komic and Hikkim', 'Monastery in the morning, then the highest post office in the world.'],
      ['Kaza to Chandratal', 'Cross Kunzum La and camp near the lake. Stars until late.'],
      ['Chandratal to Manali', 'Over Batal and Rohtang to Manali. Tour ends on arrival.'],
    ]),
    inclusions: [
      '6 nights in hotels and one night in a lakeside camp',
      'Breakfast and dinner daily',
      'Tempo traveller for the whole route',
      'Permits and monastery entry fees',
      'Driver allowances, tolls and parking',
      'Oxygen cylinder and first-aid kit',
    ],
  },
  {
    title: 'Ladakh Grand Circuit',
    location: 'Leh, Ladakh',
    duration: '12 Days / 11 Nights',
    price: 54000,
    image: cover('ladakh'),
    itinerary: days([
      ['Arrive Leh', 'Airport pickup and complete rest for acclimatisation.'],
      ['Leh local sightseeing', 'Shanti Stupa, Leh Palace and the old market on foot.'],
      ['Sham Valley', 'Magnetic Hill, Gurudwara Pathar Sahib and the Indus-Zanskar confluence.'],
      ['Leh to Nubra over Khardung La', 'One of the highest motorable roads, then Diskit monastery and the sand dunes at Hunder.'],
      ['Nubra to Turtuk', 'A day in the last Balti village on the Indian side of the border.'],
      ['Nubra to Pangong via Shyok', 'A scenic river route to the lake. Overnight in lakeside camps.'],
      ['Pangong sunrise and drive to Leh', 'Early walk by the lake, then back via Chang La.'],
      ['Leh to Tso Moriri', 'The long road south past Tso Kar. Camp at Korzok.'],
      ['Tso Moriri to Sarchu', 'Across Mahe and Pang with a high-altitude camp night.'],
      ['Sarchu to Manali', 'Cross the Baralacha, Nakeela and Lachung La passes. Descend into green.'],
      ['Rest and market day in Manali', 'Old Manali, Hadimba temple and a farewell dinner.'],
      ['Manali departure', 'Breakfast and drop at the bus stand or airport. Tour ends.'],
    ]),
    inclusions: [
      '11 nights in hotels and camps on twin sharing',
      'Breakfast and dinner daily',
      'Innova for the whole route with a Ladakh-licensed driver',
      'Inner Line and wildlife permits',
      'Oxygen cylinder and a doctor on call',
      'All fuel, tolls and driver allowances',
    ],
  },
];

interface DemoQuote {
  pkg: number;
  name: string;
  phone: string;
  pax: number;
  start: string;
  discount: number;
  status: QuoteStatus;
  agoDays: number;
}
const DEMO_QUOTES: DemoQuote[] = [
  { pkg: 0, name: 'Aarav Mehta', phone: '9876501234', pax: 4, start: '2026-12-12', discount: 0, status: 'draft', agoDays: 0 },
  { pkg: 1, name: 'Priya & Rohan Nair', phone: '9811122233', pax: 2, start: '2027-01-08', discount: 1500, status: 'sent', agoDays: 2 },
  { pkg: 2, name: 'Kabir Singh', phone: '9900011122', pax: 6, start: '2027-06-20', discount: 6000, status: 'accepted', agoDays: 9 },
  { pkg: 0, name: 'Neha Kapoor', phone: '9822233344', pax: 3, start: '2026-12-26', discount: 0, status: 'lost', agoDays: 21 },
];

export function demoQuotes(projectIds: string[]): Omit<QuoteRecord, 'id'>[] {
  return DEMO_QUOTES.map((d, i) => {
    const p = DEMO_PACKAGES[d.pkg];
    const created = new Date(Date.now() - d.agoDays * 86400000);
    const q: QuoteData = {
      number: `Q-DEMO-${100 + i}`,
      createdAt: created.toISOString(),
      validTill: new Date(created.getTime() + 7 * 86400000).toISOString(),
      customer: { name: d.name, phone: d.phone },
      pax: d.pax,
      startDate: d.start,
      rate: p.price,
      discount: d.discount,
      gstPct: 5,
      advancePct: 25,
      exclusions: DEMO_AGENCY.exclusions,
      terms: DEMO_AGENCY.terms,
      agency: DEMO_AGENCY,
      trip: { title: p.title, location: p.location, duration: p.duration, image: p.image, itinerary: p.itinerary, inclusions: p.inclusions },
    };
    return { ...q, projectId: projectIds[d.pkg], status: d.status, total: computeTotals(q).total };
  });
}
