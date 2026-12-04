import type { BodyPart } from '@/lib/types';

/** Body regions shown on the body map. `view` is the side of the body the region is tapped on. */
export const BODY_PARTS: BodyPart[] = [
  { slug: 'head', name: 'Head', view: 'front' },
  { slug: 'neck', name: 'Neck', view: 'front' },
  { slug: 'shoulder', name: 'Shoulder', view: 'front' },
  { slug: 'upper-arm', name: 'Upper Arm', view: 'front' },
  { slug: 'elbow', name: 'Elbow', view: 'back' },
  { slug: 'forearm', name: 'Forearm', view: 'front' },
  { slug: 'wrist', name: 'Wrist', view: 'front' },
  { slug: 'hand', name: 'Hand', view: 'front' },
  { slug: 'chest', name: 'Chest', view: 'front' },
  { slug: 'upper-back', name: 'Upper Back', view: 'back' },
  { slug: 'lower-back', name: 'Lower Back', view: 'back' },
  { slug: 'abs-obliques', name: 'Abs / Obliques', view: 'front' },
  { slug: 'hip', name: 'Hip', view: 'front' },
  { slug: 'glute', name: 'Glute', view: 'back' },
  { slug: 'groin', name: 'Groin', view: 'front' },
  { slug: 'quad', name: 'Thigh (Quad)', view: 'front' },
  { slug: 'hamstring', name: 'Thigh (Hamstring)', view: 'back' },
  { slug: 'knee', name: 'Knee', view: 'front' },
  { slug: 'shin', name: 'Shin', view: 'front' },
  { slug: 'calf', name: 'Calf', view: 'back' },
  { slug: 'ankle', name: 'Ankle', view: 'front' },
  { slug: 'foot', name: 'Foot', view: 'front' },
];
