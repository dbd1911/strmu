/**
 * House-ad creatives for the demo ad server.
 *
 * In production, replace `requestAdPod` (lib/ads.ts) with a VAST/VMAP request to
 * your SSP / ad server (e.g. Google Ad Manager via IMA SDK, FreeWheel, SpringServe).
 * The player already handles pods, cue points, impressions and quartile beacons.
 * All brands below are fictional.
 */
export interface AdCreative {
  id: string;
  advertiser: string;
  headline: string;
  body: string;
  cta: string;
  seconds: number;
  hue: number;
  hue2: number;
  style: 'burst' | 'slide' | 'pulse' | 'rise';
  emoji: string;
  category: string;
}

export const AD_CREATIVES: AdCreative[] = [
  { id: 'ad-northwind', advertiser: 'Northwind Coffee', headline: 'Wake up to something better.', body: 'Small-batch roasts delivered fresh every week.', cta: 'Get 30% off your first bag', seconds: 15, hue: 25, hue2: 45, style: 'rise', emoji: '☕', category: 'Food & Drink' },
  { id: 'ad-lumen', advertiser: 'Lumen Mobile', headline: 'Unlimited. Actually unlimited.', body: '5G plans from $25/mo. No contracts. No surprises.', cta: 'Switch in 5 minutes', seconds: 15, hue: 200, hue2: 260, style: 'pulse', emoji: '📶', category: 'Telecom' },
  { id: 'ad-atlas', advertiser: 'Atlas Motors', headline: 'The all-electric Atlas Trek.', body: '340 miles of range. Room for the whole crew.', cta: 'Book a test drive', seconds: 15, hue: 160, hue2: 200, style: 'slide', emoji: '⚡', category: 'Automotive' },
  { id: 'ad-fernway', advertiser: 'Fernway Travel', headline: 'Your next trip is closer than you think.', body: 'Weekend getaways from $199, flights + hotel.', cta: 'Explore deals', seconds: 10, hue: 180, hue2: 120, style: 'burst', emoji: '✈️', category: 'Travel' },
  { id: 'ad-kettle', advertiser: 'Kettle & Crumb', headline: 'Snack o’clock, perfected.', body: 'Kettle-cooked chips with nothing artificial.', cta: 'Find a store', seconds: 10, hue: 45, hue2: 10, style: 'burst', emoji: '🥨', category: 'Food & Drink' },
  { id: 'ad-pulse', advertiser: 'Pulse Fitness', headline: 'Your gym. Your living room.', body: 'Live classes from world-class coaches. First month free.', cta: 'Start free trial', seconds: 15, hue: 340, hue2: 290, style: 'pulse', emoji: '🏃', category: 'Health' },
  { id: 'ad-harbor', advertiser: 'Harbor Home', headline: 'Make it feel like home.', body: 'Modern furniture that ships free in 3 days.', cta: 'Shop the sale', seconds: 10, hue: 30, hue2: 200, style: 'slide', emoji: '🛋️', category: 'Retail' },
  { id: 'ad-bright', advertiser: 'Bright Paws', headline: 'Food they’ll actually get excited about.', body: 'Fresh, vet-designed meals for dogs & cats.', cta: 'Build their plan', seconds: 15, hue: 95, hue2: 50, style: 'rise', emoji: '🐾', category: 'Pets' },
];

/** Ad config — tune ad load here. */
export const AD_CONFIG = {
  prerollPodSize: 1,
  midrollPodSize: 2,
  /** Target seconds of content between mid-roll breaks. Real platforms use ~8–12 min; demo media is short. */
  midrollEvery: 200,
  minContentForMidroll: 150,
  /** Live TV: seconds of viewing between ad breaks. */
  liveBreakEvery: 240,
  /** Demo economics */
  cpm: 22, // USD per 1000 impressions (CTV-style eCPM)
  creatorShare: 0.55,
};
