import type { BodyView } from '@/lib/types';

/**
 * Shapes for the body map, in a 200 × 440 coordinate space (figure faces the viewer).
 * Paired limbs are defined once on the viewer's left and mirrored automatically.
 */
export const MAP_WIDTH = 200;
export const MAP_HEIGHT = 440;

export type Shape =
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { kind: 'rect'; x: number; y: number; w: number; h: number; r: number };

export type Region = { slug: string; shapes: Shape[] };

const ellipse = (cx: number, cy: number, rx: number, ry: number): Shape => ({ kind: 'ellipse', cx, cy, rx, ry });
const rect = (x: number, y: number, w: number, h: number, r = 8): Shape => ({ kind: 'rect', x, y, w, h, r });

function mirror(s: Shape): Shape {
  return s.kind === 'ellipse'
    ? { ...s, cx: MAP_WIDTH - s.cx }
    : { ...s, x: MAP_WIDTH - s.x - s.w };
}

/** One shape on the left, plus its mirror on the right. */
const pair = (s: Shape): Shape[] => [s, mirror(s)];

// Shared by both views.
const head: Region = { slug: 'head', shapes: [ellipse(100, 32, 22, 26)] };
const neck: Region = { slug: 'neck', shapes: [rect(90, 56, 20, 16, 4)] };
const upperArm: Region = { slug: 'upper-arm', shapes: pair(rect(45, 94, 19, 54, 9)) };
const elbow: Region = { slug: 'elbow', shapes: pair(ellipse(54, 156, 10, 8)) };
const forearm: Region = { slug: 'forearm', shapes: pair(rect(42, 165, 17, 50, 8)) };
const wrist: Region = { slug: 'wrist', shapes: pair(rect(41, 217, 16, 10, 5)) };
const hand: Region = { slug: 'hand', shapes: pair(ellipse(49, 243, 10, 14)) };
const shoulder: Region = { slug: 'shoulder', shapes: pair(ellipse(64, 84, 16, 13)) };
const knee: Region = { slug: 'knee', shapes: pair(ellipse(84.5, 298, 12, 11)) };
const ankle: Region = { slug: 'ankle', shapes: pair(ellipse(84.5, 400, 9, 7)) };
const foot: Region = { slug: 'foot', shapes: pair(ellipse(82, 418, 14, 9)) };

// Draw order matters: later regions sit on top (joints over limbs).
export const BODY_MAP: Record<BodyView, Region[]> = {
  front: [
    head,
    neck,
    { slug: 'chest', shapes: [rect(74, 72, 52, 50, 10)] },
    { slug: 'abs-obliques', shapes: [rect(76, 124, 48, 56)] },
    upperArm,
    forearm,
    wrist,
    hand,
    { slug: 'quad', shapes: pair(rect(72, 210, 25, 76, 11)) },
    { slug: 'shin', shapes: pair(rect(75, 312, 19, 80, 9)) },
    { slug: 'hip', shapes: pair(ellipse(79, 194, 10, 12)) },
    { slug: 'groin', shapes: [rect(91, 184, 18, 24, 6)] },
    shoulder,
    elbow,
    knee,
    ankle,
    foot,
  ],
  back: [
    head,
    neck,
    { slug: 'upper-back', shapes: [rect(74, 72, 52, 58, 10)] },
    { slug: 'lower-back', shapes: [rect(76, 132, 48, 44)] },
    upperArm,
    forearm,
    wrist,
    hand,
    { slug: 'glute', shapes: pair(ellipse(88, 196, 13, 16)) },
    { slug: 'hamstring', shapes: pair(rect(72, 214, 25, 72, 11)) },
    { slug: 'calf', shapes: pair(rect(75, 312, 19, 80, 9)) },
    shoulder,
    elbow,
    knee,
    ankle,
    foot,
  ],
};
