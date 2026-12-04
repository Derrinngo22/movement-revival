export type BodyView = 'front' | 'back';

export type BodyPart = {
  slug: string;
  name: string;
  view: BodyView;
};

export type RehabPhase = {
  title: string;
  goal: string;
  exercises: string[];
};

export type Injury = {
  id: number;
  slug: string;
  name: string;
  summary: string;
  symptoms: string;
  causes: string;
  redFlags: string;
  rehab: RehabPhase[];
  prevention: string;
  sports: string[];
  imagePath: string | null;
  bodyParts: string[]; // body part slugs
  createdAt: string;
  updatedAt: string;
};

/** Fields needed to create an injury (id, slug and timestamps are set by the server). */
export type NewInjury = Omit<Injury, 'id' | 'slug' | 'imagePath' | 'createdAt' | 'updatedAt'> & {
  imagePath?: string | null;
};

/** Lightweight row used in lists. */
export type InjurySummary = Pick<Injury, 'slug' | 'name' | 'summary' | 'bodyParts'>;
