import { BODY_PARTS } from '@/data/body-parts';

const NAMES = new Map(BODY_PARTS.map((p) => [p.slug, p.name]));

export function bodyPartName(slug: string): string {
  return NAMES.get(slug) ?? slug;
}
