import { FLOWER_SVG } from './artwork';

/**
 * Scene manifest: declarative list of morph targets for scroll-driven animation.
 * 
 * To add a new artwork:
 * 1. Export its SVG path data string from artwork.js
 * 2. Add an entry here
 * 3. That's it — the engine handles everything else
 * 
 * Properties:
 * - id:       unique identifier for caching/debugging
 * - type:     'text' or 'svg'
 * - content:  text string or SVG path data string
 * - position: { x, y } normalized canvas position (0-1). { x: 0.5, y: 0.5 } = center
 * - scale:    multiplier for the artwork bounding box (1.0 = default fit)
 */
export const SCENE_MANIFEST = [
  {
    id: 'flower',
    type: 'svg',
    content: FLOWER_SVG,
    position: { x: 0.5, y: 0.5 },
    scale: 0.8,
  },
  // Example: add more entries to extend the scroll journey
  // {
  //   id: 'butterfly',
  //   type: 'svg',
  //   content: BUTTERFLY_SVG,
  //   position: { x: 0.3, y: 0.6 },
  //   scale: 0.9,
  // },
];
