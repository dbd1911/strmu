import type { Channel, Program } from '../types';

export interface Slot {
  program: Program;
  start: number; // ms epoch
  end: number;
}

const MIN = 60_000;

/** Channels loop their program list continuously, anchored to a fixed epoch so every viewer sees the same "live" schedule. */
const ANCHOR = Date.UTC(2024, 0, 1, 5, 0, 0);

function cycleMs(ch: Channel) {
  return ch.programs.reduce((a, p) => a + p.minutes * MIN, 0);
}

export function slotsBetween(ch: Channel, from: number, to: number): Slot[] {
  if (!ch.programs.length) return [];
  const cycle = cycleMs(ch);
  // offset each channel so they don't all flip at the same instant
  const anchor = ANCHOR + (ch.number % 7) * 5 * MIN;
  const cycleStart = anchor + Math.floor((from - anchor) / cycle) * cycle;
  const out: Slot[] = [];
  let t = cycleStart;
  let i = 0;
  while (t < to) {
    const p = ch.programs[i % ch.programs.length];
    const end = t + p.minutes * MIN;
    if (end > from) out.push({ program: p, start: t, end });
    t = end;
    i++;
    if (i > 5000) break;
  }
  return out;
}

export function nowPlaying(ch: Channel, at = Date.now()): { now?: Slot; next?: Slot } {
  const [now, next] = slotsBetween(ch, at, at + 6 * 60 * MIN);
  return { now, next };
}
