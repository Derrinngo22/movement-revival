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

// ---------- friends' injury log ----------

export type LogStatus = 'active' | 'recovered';

export type Person = { id: number; name: string; openLogs: number };

export type LogSummary = {
  id: number;
  personId: number;
  personName: string;
  title: string;
  bodyPart: string; // body part slug
  injurySlug: string | null;
  injuryName: string | null;
  pain: number; // 0–10
  status: LogStatus;
  startedOn: string; // YYYY-MM (month the injury started)
  updatedAt: string; // SQLite UTC "YYYY-MM-DD HH:MM:SS"
  updateCount: number;
};

export type LogUpdate = {
  id: number;
  authorId: number;
  authorName: string;
  note: string;
  pain: number | null;
  status: LogStatus | null;
  createdAt: string;
};

export type InjuryLog = LogSummary & { notes: string; createdAt: string; updates: LogUpdate[] };
