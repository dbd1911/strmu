import type { MediaSource } from '../types';

/**
 * Demo media pool.
 *
 * STRMU ships with open-licensed films from the Blender Foundation (CC BY) so the
 * player, ad breaks and live channels are fully functional out of the box.
 * Fictional catalog titles reuse these streams as stand-in media. Swap the
 * `media` arrays in catalog.ts for your own CDN / licensed content in production.
 *
 * Each entry lists fallbacks: the player tries them in order if one fails.
 * Sources: Internet Archive mirrors, Mux & Unified Streaming public HLS test streams (verified Nov 2026).
 */
const ARCHIVE = 'https://archive.org/download/';
const MUX_BBB = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';
const USP_TOS = 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8';

export const MEDIA: Record<string, { sources: MediaSource[]; still?: string; seconds: number }> = {
  bbb: {
    sources: [
      { src: ARCHIVE + 'BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4', type: 'mp4' },
      { src: MUX_BBB, type: 'hls' },
    ],
    seconds: 596,
  },
  sintel: {
    sources: [
      { src: ARCHIVE + 'Sintel/sintel-2048-stereo.mp4', type: 'mp4' },
      { src: ARCHIVE + 'Sintel/sintel-2048-stereo_512kb.mp4', type: 'mp4' },
      { src: MUX_BBB, type: 'hls' },
    ],
    seconds: 888,
  },
  tos: {
    sources: [
      { src: USP_TOS, type: 'hls' },
      { src: ARCHIVE + 'Tears-of-Steel/tears_of_steel_720p.mp4', type: 'mp4' },
      { src: 'https://download.blender.org/demo/movies/ToS/tears_of_steel_720p.mov', type: 'mp4' },
    ],
    seconds: 734,
  },
  ed: {
    sources: [
      { src: ARCHIVE + 'ElephantsDream/ed_hd.mp4', type: 'mp4' },
      { src: ARCHIVE + 'ElephantsDream/ed_1024_512kb.mp4', type: 'mp4' },
      { src: MUX_BBB, type: 'hls' },
    ],
    seconds: 653,
  },
};

const POOL = ['bbb', 'sintel', 'tos', 'ed'];

export function mediaFor(index: number): MediaSource[] {
  return MEDIA[POOL[index % POOL.length]].sources;
}
