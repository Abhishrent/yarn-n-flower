import { FLOWER_SVG, BAG_SVG, HEART_SVG } from './artwork';

/**
 * Scene manifest: declarative list of morph targets for scroll-driven animation.
 * The yarn morphs through: welcome text → brand name text → flower → shopping bag → heart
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
    id: 'bag',
    type: 'svg',
    content: BAG_SVG,
    position: { x: 0.5, y: 0.5 },
    scale: 0.7,
  },
  {
    id: 'heart',
    type: 'svg',
    content: HEART_SVG,
    position: { x: 0.5, y: 0.5 },
    scale: 0.65,
  },
];
