import { cacheLife, cacheTag } from "next/cache";
import { resume, repoSlug, type Decision, type Metric, type ResumeProject, type Track } from "./resume";

/** Tag shared by all GitHub data; /api/revalidate refreshes it on demand. */
export const GITHUB_CACHE_TAG = "github";

/** Re-check GitHub every 15 minutes; new portfolio-tagged repos appear without any per-repo setup. */
const GITHUB_CACHE_LIFE = { stale: 300, revalidate: 900, expire: 86400 };

const API = "https://api.github.com";
const USERNAME = process.env.GITHUB_USERNAME ?? "Abiks06";
const TOPIC = process.env.GITHUB_PORTFOLIO_TOPIC ?? "portfolio";

export type Project = {
  slug: string;
  name: string;
  description: string | null;
  url: string | null;
  homepage: string | null;
  stars: number;
  forks: number;
  pushedAt: string | null;
  topics: string[];
  /** Bytes of code per language, largest first. */
  languages: { name: string; bytes: number }[];
  featured: boolean;
  highlights: string[];
  keywords: string[];
  startDate?: string;
  endDate?: string;
  /** A picture of the project: the card's own image, else a screenshot of its live demo. */
  image: string | null;
  /** When the screenshot was taken, if it is one. */
  imageCapturedAt?: string;
  tracks: Track[];
  metrics: Metric[];
  decisions: Decision[];
  pipeline: string[];
};

type GitHubRepo = {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  topics?: string[];
  fork: boolean;
  archived: boolean;
};

function headers(accept = "application/vnd.github+json"): HeadersInit {
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: accept,
    "X-GitHub-Api-Version": "2022-11-28",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function gh<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { headers: headers() });
  if (!res.ok) throw new Error(`GitHub ${path} failed: ${res.status}`);
  return res.json() as Promise<T>;
}

function prettify(repoName: string) {
  return repoName.replace(/[-_]+/g, " ");
}

/** Where a project repo keeps its own card data (all fields optional). */
const CARD_PATH = ".github/portfolio.json";

type Card = Partial<Omit<ResumeProject, "repo">> & { image?: string };

const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}(-\d{2})?$/.test(v);
const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");
const isTracks = (v: unknown): v is Track[] => Array.isArray(v) && v.every((x) => x === "backend" || x === "fullstack" || x === "ml");
const isObjects = <T>(v: unknown, keys: string[]): v is T[] =>
  Array.isArray(v) && v.every((x) => x && typeof x === "object" && keys.every((k) => typeof (x as Record<string, unknown>)[k] === "string"));

/** Keeps only well-formed fields, so a typo in one repo's file can't break the page. */
function parseCard(raw: unknown): Card {
  if (!raw || typeof raw !== "object") return {};
  const r = raw as Record<string, unknown>;
  return {
    ...(typeof r.name === "string" && { name: r.name }),
    ...(typeof r.featured === "boolean" && { featured: r.featured }),
    ...(typeof r.description === "string" && { description: r.description }),
    ...(isDate(r.startDate) && { startDate: r.startDate }),
    ...(isDate(r.endDate) && { endDate: r.endDate }),
    ...(isStrings(r.highlights) && { highlights: r.highlights }),
    ...(isStrings(r.keywords) && { keywords: r.keywords }),
    ...(typeof r.image === "string" && r.image.startsWith("https://") && { image: r.image }),
    ...(isTracks(r.tracks) && { tracks: r.tracks }),
    ...(isObjects<Metric>(r.metrics, ["value", "label"]) && { metrics: r.metrics }),
    ...(isObjects<Decision>(r.decisions, ["choice", "over", "because"]) && { decisions: r.decisions }),
    ...(isStrings(r.pipeline) && { pipeline: r.pipeline }),
  };
}

/** The repo's own .github/portfolio.json, or nothing when it has none. */
async function repoCard(repo: string): Promise<Card> {
  try {
    const res = await fetch(`${API}/repos/${USERNAME}/${repo}/contents/${CARD_PATH}`, { headers: headers("application/vnd.github.raw+json") });
    return res.ok ? parseCard(await res.json()) : {};
  } catch {
    return {};
  }
}

function toProject(repo: GitHubRepo | null, extra: Card | undefined, languages: Record<string, number>): Project {
  const name = extra?.name ?? prettify(repo?.name ?? "");
  return {
    slug: repoSlug(repo?.name ?? name),
    name,
    // Repos without a GitHub description borrow the first resume highlight.
    description: repo?.description ?? extra?.description ?? extra?.highlights?.[0] ?? null,
    url: repo?.html_url ?? null,
    homepage: repo?.homepage || null,
    stars: repo?.stargazers_count ?? 0,
    forks: repo?.forks_count ?? 0,
    pushedAt: repo?.pushed_at ?? null,
    topics: (repo?.topics ?? []).filter((t) => t !== TOPIC),
    languages: Object.entries(languages)
      .map(([name, bytes]) => ({ name, bytes }))
      .sort((a, b) => b.bytes - a.bytes),
    featured: extra?.featured ?? false,
    highlights: extra?.highlights ?? [],
    keywords: extra?.keywords ?? [],
    startDate: extra?.startDate,
    endDate: extra?.endDate,
    image: extra?.image ?? null,
    tracks: extra?.tracks ?? [],
    metrics: extra?.metrics ?? [],
    decisions: extra?.decisions ?? [],
    pipeline: extra?.pipeline ?? [],
  };
}

/**
 * Screenshots of the live demos, from the `screenshots` branch that
 * .github/workflows/screenshots.yml republishes daily (scripts/capture-screenshots.mjs).
 * Served from raw.githubusercontent.com pinned to the branch's commit, so a URL only changes when
 * its image does. (jsDelivr would cache longer, but Edge's tracking prevention flags it.)
 * Empty on any failure: cards just have no picture.
 */
async function getScreenshots(): Promise<Map<string, { url: string; capturedAt: string }>> {
  try {
    const branch = await gh<{ commit: { sha: string } }>(`/repos/${USERNAME}/portfolio/branches/screenshots`);
    const base = `https://raw.githubusercontent.com/${USERNAME}/portfolio/${branch.commit.sha}`;
    const res = await fetch(`${base}/manifest.json`);
    if (!res.ok) return new Map();
    const manifest = (await res.json()) as Record<string, { file: string; capturedAt: string }>;
    return new Map(Object.entries(manifest).map(([slug, m]) => [slug, { url: `${base}/${m.file}`, capturedAt: m.capturedAt }]));
  } catch {
    return new Map();
  }
}

/** Projects from resume.json alone, used when GitHub is unreachable. */
function fallbackProjects(): Project[] {
  return resume.projects.map((p) => toProject(null, p, {}));
}

/**
 * Public repos tagged with the portfolio topic, each described by its own
 * .github/portfolio.json (overridden field by field by a matching resume.json entry),
 * plus resume-only projects that have no repo.
 * Featured first, then most recently pushed.
 */
export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife(GITHUB_CACHE_LIFE);
  cacheTag(GITHUB_CACHE_TAG);

  try {
    const repos = await gh<GitHubRepo[]>(`/users/${USERNAME}/repos?per_page=100&type=owner&sort=pushed`);
    const tagged = repos.filter((r) => !r.fork && !r.archived && r.topics?.includes(TOPIC));
    const byRepo = new Map(resume.projects.filter((p) => p.repo).map((p) => [p.repo!.toLowerCase(), p]));
    const shots = await getScreenshots();

    const fromGitHub = await Promise.all(
      tagged.map(async (repo) => {
        const [languages, card] = await Promise.all([
          gh<Record<string, number>>(`/repos/${USERNAME}/${repo.name}/languages`).catch(() => ({})),
          repoCard(repo.name),
        ]);
        const project = toProject(repo, { ...card, ...byRepo.get(repo.name.toLowerCase()) }, languages);
        const shot = shots.get(project.slug);
        if (!project.image && shot) {
          project.image = shot.url;
          project.imageCapturedAt = shot.capturedAt;
        }
        return project;
      }),
    );
    const resumeOnly = resume.projects.filter((p) => !p.repo).map((p) => toProject(null, p, {}));

    return [...fromGitHub, ...resumeOnly].sort(
      (a, b) => Number(b.featured) - Number(a.featured) || (b.pushedAt ?? "").localeCompare(a.pushedAt ?? ""),
    );
  } catch (error) {
    console.error(error);
    return fallbackProjects();
  }
}

/** Public profile numbers for the stats row; null when GitHub is unreachable. */
export async function getGitHubStats(): Promise<{ publicRepos: number; followers: number } | null> {
  "use cache";
  cacheLife(GITHUB_CACHE_LIFE);
  cacheTag(GITHUB_CACHE_TAG);

  try {
    const user = await gh<{ public_repos: number; followers: number }>(`/users/${USERNAME}`);
    return { publicRepos: user.public_repos, followers: user.followers };
  } catch (error) {
    console.error(error);
    return null;
  }
}
