import data from "../../content/resume.json";

export type Profile = { network: string; username: string; url: string };

export type Education = {
  institution: string;
  url?: string;
  area: string;
  studyType: string;
  startDate: string;
  endDate?: string;
  score?: string;
  courses?: string[];
  activities?: string[];
};

export type Work = {
  name: string;
  position: string;
  location?: string;
  startDate: string;
  endDate?: string;
  summary?: string;
  highlights: string[];
  keywords?: string[];
  /** Projects that cover the same ground, by repo name, with what they share (a fact true of both). */
  related?: { repo: string; shared: string }[];
};

export type Leadership = {
  organization: string;
  position: string;
  startDate: string;
  endDate?: string;
  teamSize?: number;
  highlights: string[];
  /** The repo this role produced. */
  repo?: string;
};

export type Track = "backend" | "fullstack" | "ml";

/** A measured result, e.g. { value: "79%", label: "of 310 Ghanaian plates read exactly" }. */
export type Metric = { value: string; label: string; /** A short label that puts it in the hero's proof row. */ headline?: string };

/** A design choice and the alternative it beat. */
export type Decision = { choice: string; over: string; because: string };

/** Extra detail for a project. `repo` links it to a GitHub repo of the same name. */
export type ResumeProject = {
  repo?: string;
  name: string;
  featured?: boolean;
  startDate?: string;
  endDate?: string;
  description?: string;
  highlights?: string[];
  keywords?: string[];
  tracks?: Track[];
  metrics?: Metric[];
  decisions?: Decision[];
  /** How a request or a frame flows through the system, one stage per entry. */
  pipeline?: string[];
};

/** Role focuses: each has a CV at /cv/<id>, written in resume.json under `cvs`. */
export const TRACKS: { id: Track; label: string }[] = [
  { id: "backend", label: "Backend & security" },
  { id: "fullstack", label: "Full-stack" },
  { id: "ml", label: "Applied ML & 3D" },
];

/**
 * A CV written for one role. Bullets are chosen by a phrase they contain, in the order given, so the
 * wording itself stays in one place (the jobs above, or the project's own repo).
 */
export type TailoredCv = {
  headline: string;
  summary: string;
  /** Put the projects above the jobs. */
  projectsFirst?: boolean;
  /** Employer name → phrases. */
  work: Record<string, string[]>;
  /** Project slug → phrases, in the order the projects appear. */
  projects: Record<string, string[]>;
  /** Phrases from the role titles, in order; every role by default. */
  leadership?: string[];
  /** Bullets per leadership role, one by default. */
  leadershipPoints?: number;
  skills: Record<string, string[]>;
  certificates: string[];
};

/** The slug a repo's project gets on the page (matches getProjects). */
export const repoSlug = (repo: string) => repo.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export type Resume = {
  basics: {
    name: string;
    label: string;
    /** A one-sentence statement for the scroll-lit section under the hero. */
    statement?: string;
    availability?: string;
    /** IANA zone for the local-time badge, e.g. Africa/Accra. */
    timezone?: string;
    image?: string;
    email: string;
    summary: string;
    location: { city: string; countryCode: string };
    profiles: Profile[];
  };
  education: Education[];
  work: Work[];
  leadership: Leadership[];
  projects: ResumeProject[];
  certificates: { name: string; issuer: string; date?: string; url?: string }[];
  skills: { name: string; keywords: string[] }[];
  languages: { language: string; fluency: string }[];
  interests: { name: string }[];
  cvs: Record<Track, TailoredCv>;
};

export const resume = data as Resume;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-07" → "Jul 2026", "2023" → "2023". */
export function formatDate(date?: string) {
  if (!date) return "Present";
  const [year, month] = date.split("-");
  return month ? `${MONTHS[Number(month) - 1]} ${year}` : year;
}

export function formatRange(start: string, end?: string) {
  return `${formatDate(start)} – ${formatDate(end)}`;
}
