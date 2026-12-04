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
