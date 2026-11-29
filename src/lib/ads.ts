import { AD_CONFIG, AD_CREATIVES, type AdCreative } from '../data/ads';

let cursor = Math.floor(Math.random() * AD_CREATIVES.length);

/**
 * Mock ad decision server. Returns a pod of creatives, rotating through inventory so
 * the same advertiser doesn't repeat back-to-back. Swap for a VAST request in production.
 */
export function requestAdPod(size: number): AdCreative[] {
  const pod: AdCreative[] = [];
  for (let i = 0; i < size; i++) {
    pod.push(AD_CREATIVES[cursor % AD_CREATIVES.length]);
    cursor++;
  }
  return pod;
}

/** Compute mid-roll cue points (seconds) for a piece of content. */
export function cuePoints(duration: number): number[] {
  if (!isFinite(duration) || duration < AD_CONFIG.minContentForMidroll) return [];
  const breaks = Math.max(1, Math.min(6, Math.floor(duration / AD_CONFIG.midrollEvery)));
  const gap = duration / (breaks + 1);
  return Array.from({ length: breaks }, (_, i) => Math.round(gap * (i + 1)));
}

export function revenueFor(impressions: number, share = 1) {
  return (impressions / 1000) * AD_CONFIG.cpm * share;
}
