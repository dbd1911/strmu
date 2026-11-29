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
 */
const GTV = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/';

export const MEDIA: Record<string, { sources: MediaSource[]; still: string; seconds: number }> = {
  bbb: {
    sources: [
      { src: GTV + 'BigBuckBunny.mp4', type: 'mp4' },
      { src: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', type: 'hls' },
      { src: 'https://download.blender.org/peach/bigbuckbunny_movies/BigBuckBunny_320x180.mp4', type: 'mp4' },
    ],
    still: GTV + 'images/BigBuckBunny.jpg',
    seconds: 596,
  },
  sintel: {
    sources: [
      { src: GTV + 'Sintel.mp4', type: 'mp4' },
      { src: 'https://download.blender.org/durian/trailer/sintel_trailer-720p.mp4', type: 'mp4' },
      { src: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', type: 'hls' },
    ],
    still: GTV + 'images/Sintel.jpg',
    seconds: 888,
  },
  tos: {
    sources: [
      { src: GTV + 'TearsOfSteel.mp4', type: 'mp4' },
      {
        src: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8',
        type: 'hls',
      },
      { src: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', type: 'hls' },
    ],
    still: GTV + 'images/TearsOfSteel.jpg',
    seconds: 734,
  },
  ed: {
    sources: [
      { src: GTV + 'ElephantsDream.mp4', type: 'mp4' },
      { src: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', type: 'hls' },
    ],
    still: GTV + 'images/ElephantsDream.jpg',
    seconds: 653,
  },
};

const POOL = ['bbb', 'sintel', 'tos', 'ed'];

export function mediaFor(index: number): MediaSource[] {
  return MEDIA[POOL[index % POOL.length]].sources;
}
