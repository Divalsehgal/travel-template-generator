export interface FaqItem {
  q: string;
  a: string;
}

export const SITE_FAQ: FaqItem[] = [
  {
    q: 'Does it handle GST?',
    a: 'Yes. Set your GST rate and GSTIN once. Every quote shows the price, the GST and the total, with amounts written the Indian way, for example ₹3,33,900.',
  },
  {
    q: 'Do my customers need an account?',
    a: 'No. They open a link, read the quote and press Accept. You see when it was opened and when it was accepted.',
  },
  {
    q: 'Can I reuse an itinerary?',
    a: 'That is the point of a package. Write the days, what is included and a price once, then make a quote for each enquiry in under a minute. Changing a package later never changes a quote you already sent.',
  },
  {
    q: 'Can I use my own logo and colours?',
    a: 'Yes. Add your logo and one brand colour in Agency settings and every quote uses them, including the PDF.',
  },
  {
    q: 'Will the PDF break across pages badly?',
    a: 'No. Day entries are never split across pages, the price stays together, and your name and contact repeat at the top and bottom of every page.',
  },
  {
    q: 'What does it cost?',
    a: 'Parao is free during early access. A paid plan for agencies that want no Parao footer on their quotes is planned. Join the waitlist on the pricing page.',
  },
];
