import { FLOWER_SVG } from './artwork';

/**
 * Scene manifest: declarative list of morph targets for scroll-driven animation.
 * The yarn morphs through: welcome text → brand name text → flower
 */
export const SCENE_MANIFEST = [
  {
    id: 'flower',
    type: 'svg',
    content: FLOWER_SVG,
    position: { x: 0.5, y: 0.5 },
    scale: 0.8,
  },
  {
    id: 'flower_pause',
    type: 'svg',
    content: FLOWER_SVG,
    position: { x: 0.5, y: 0.5 },
    scale: 0.8,
  },
  {
    id: 'margins',
    type: 'margins',
    content: '',
    position: { x: 0.5, y: 0.5 },
    scale: 1.0,
  }
];
