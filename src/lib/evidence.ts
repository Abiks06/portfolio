import type { Project } from "./github";
import { shortName } from "./ink";
import { repoSlug, type Resume } from "./resume";

/** Where a skill was actually used: `href` for a project, none for a job. */
export type Evidence = { label: string; href?: string };

const EMPLOYERS: [RegExp, string][] = [
  [/ecobank/i, "Ecobank"],
  [/access bank/i, "Access Bank"],
  [/stanbic/i, "Stanbic"],
];
export const employerName = (name: string) => EMPLOYERS.find(([re]) => re.test(name))?.[1] ?? name;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Skills that go by another name in job descriptions and repo metadata. */
const ALIASES: Record<string, string[]> = {
  "React Three Fiber": ["react-three-fiber"],
  "Spring Data JPA": ["JPA/Hibernate"],
  Hibernate: ["JPA/Hibernate"],
  "REST APIs": ["RESTful APIs"],
  "Integration Testing": ["integration tests"],
  Linux: ["Oracle Linux"],
  VirtualBox: ["Oracle VirtualBox"],
  SQL: ["PostgreSQL", "DuckDB"],
};

/** This site is a project too, and uses these. */
const HERE = new Set(["React", "Next.js", "TypeScript", "Git"]);
const SOURCE = "https://github.com/Abiks06/portfolio";

/** Matches each skill against the jobs, team roles and project repos, so the list shows its own proof. */
export function evidenceFor(skill: string, resume: Resume, projects: Project[]): Evidence[] {
  const names = [skill, ...(ALIASES[skill] ?? [])];
  const res = names.map((n) => new RegExp(`(^|[^\\w+#])${escape(n)}($|[^\\w+#])`, "i"));
  const hit = (texts: string[]) => texts.some((t) => res.some((re) => re.test(t)));

  const jobs = resume.work
    .filter((w) => hit([...(w.keywords ?? []), ...w.highlights]))
    .map((w): Evidence => ({ label: employerName(w.name) }));
  const repos = projects
    .filter((p) => hit([...p.keywords, ...p.languages.map((l) => l.name), ...p.topics, ...p.highlights, p.description ?? ""]))
    .map((p): Evidence => ({ label: shortName(p.name), href: `/work/${p.slug}` }));
  const teams = resume.leadership
    .filter((l) => hit(l.highlights))
    .map((l): Evidence => {
      const slug = l.repo && repoSlug(l.repo);
      return { label: `${l.position.split(" · ")[1] ?? l.position} team`, href: projects.some((p) => p.slug === slug) ? `/work/${slug}` : undefined };
    });
  return [...jobs, ...repos, ...(repos.length ? [] : teams), ...(HERE.has(skill) ? [{ label: "This site", href: SOURCE }] : [])];
}
