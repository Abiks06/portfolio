import Link from "next/link";
import { Icon } from "@/components/icons";
import { getProjects } from "@/lib/github";
import { inOrder } from "@/lib/ink";
import { formatRange, resume, TRACKS, type Track } from "@/lib/resume";
import { PrintButton } from "./print-button";

/** The items holding each phrase, in the phrases' order. A phrase that no longer matches is skipped and reported in the build. */
function pick<T>(items: T[], phrases: string[], text: (item: T) => string): T[] {
  return phrases.flatMap((phrase) => {
    const found = items.find((item) => text(item).includes(phrase));
    if (!found) console.warn(`CV: nothing contains "${phrase}"`);
    return found ? [found] : [];
  });
}
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

/**
 * The CV, generated from content/resume.json and the GitHub-synced projects, so it never drifts from
 * the site. With a track it's the version written for that role: its own summary, projects, bullets,
 * skills and certificates (`cvs` in resume.json).
 */
export async function CvDocument({ track }: { track?: Track }) {
  const { basics, education, languages } = resume;
  const cv = track && resume.cvs[track];
  const all = inOrder(await getProjects());

  const work = resume.work.map((w) => ({
    ...w,
    highlights: cv?.work[w.name] ? pick(w.highlights, cv.work[w.name], String) : w.highlights.slice(0, 4),
  }));
  const projects = cv
    ? Object.entries(cv.projects).flatMap(([slug, phrases]) => {
        const project = all.find((p) => p.slug === slug);
        return project ? [{ ...project, highlights: pick(project.highlights, phrases, String) }] : [];
      })
    : all.filter((p) => p.featured).slice(0, 4);
  const leadership = cv?.leadership ? pick(resume.leadership, cv.leadership, (l) => l.position) : resume.leadership;
  const certificates = cv ? cv.certificates.flatMap((name) => resume.certificates.filter((c) => c.name === name)) : resume.certificates;
  const skills = cv ? Object.entries(cv.skills).map(([name, keywords]) => ({ name, keywords })) : resume.skills;

  const experienceSection = (
    <>
        <h2>Experience</h2>
        {work.map((w) => (
          <section key={`${w.name}-${w.startDate}`}>
            <div className="cv-line">
              <h3>
                {w.position}, {w.name}
              </h3>
              <span>{formatRange(w.startDate, w.endDate)}</span>
            </div>
            <ul>
              {w.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </section>
        ))}
    </>
  );

  const projectsSection = projects.length > 0 && (
    <>
      <h2>Selected projects</h2>
      {projects.map((p) => (
        <section key={p.slug}>
          <div className="cv-line">
            <h3>{p.name}</h3>
            {(p.homepage ?? p.url) && <a href={(p.homepage ?? p.url)!}>{bare((p.homepage ?? p.url)!)}</a>}
          </div>
          {cv ? (
            <>
              <p className="cv-soft">{p.keywords.join(", ")}</p>
              <ul>
                {p.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <p>{p.highlights[0] ?? p.description}</p>
              {p.metrics.length > 0 && (
                <p className="cv-soft">
                  {p.metrics
                    .slice(0, 2)
                    .map((m) => `${m.value} ${m.label}`)
                    .join("; ")}
                  .
                </p>
              )}
            </>
          )}
        </section>
      ))}
    </>
  );

  return (
    <main id="main" className="cv-page">
      <div className="cv-bar">
        <Link href="/" className="text-link">
          <Icon name="back" /> Portfolio
        </Link>
        <nav aria-label="CV versions">
          {[{ id: undefined, label: "General" }, ...TRACKS].map((t) => (
            <Link key={t.label} href={t.id ? `/cv/${t.id}` : "/cv"} aria-current={t.id === track ? "page" : undefined}>
              {t.label}
            </Link>
          ))}
        </nav>
        <PrintButton />
      </div>

      <article className="cv">
        <header>
          <h1>{basics.name}</h1>
          <p className="cv-role">{cv?.headline ?? basics.label}</p>
          <ul>
            <li>
              <a href={`mailto:${basics.email}`}>{basics.email}</a>
            </li>
            <li>Accra, Ghana</li>
            {basics.profiles.map((p) => (
              <li key={p.network}>
                <a href={p.url}>{bare(p.url)}</a>
              </li>
            ))}
          </ul>
        </header>
        <p>{cv?.summary ?? basics.summary}</p>

        {cv?.projectsFirst ? projectsSection : experienceSection}
        {cv?.projectsFirst ? experienceSection : projectsSection}

        <h2>Leadership</h2>
        {leadership.map((l) => (
          <section key={l.position}>
            <div className="cv-line">
              <h3>{l.position.replace(" · ", ", ")}</h3>
              <span>{formatRange(l.startDate, l.endDate)}</span>
            </div>
            <p>
              {l.organization}
              {l.teamSize ? `, ${l.teamSize}-person team` : ""}. {!cv?.leadershipPoints && l.highlights[0]}
            </p>
            {cv?.leadershipPoints && (
              <ul>
                {l.highlights.slice(0, cv.leadershipPoints).map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <div className="cv-columns">
          <div>
            <h2>Education</h2>
            {education.map((e) => (
              <section key={e.institution}>
                <h3>{e.institution}</h3>
                <p>
                  {e.studyType} {e.area}, {formatRange(e.startDate, e.endDate)}
                  {e.score && `. ${e.score}`}
                </p>
              </section>
            ))}
            <h2>Certificates</h2>
            <ul className="cv-plain">
              {certificates.map((c) => (
                <li key={c.name}>
                  {c.name}, <span className="cv-soft">{c.issuer.replace(" · ", ", ")}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Skills</h2>
            <dl>
              {skills.map((s) => (
                <div key={s.name}>
                  <dt>{s.name}</dt>
                  <dd>{s.keywords.join(", ")}</dd>
                </div>
              ))}
            </dl>
            <h2>Languages</h2>
            <p>{languages.map((l) => `${l.language}: ${l.fluency.toLowerCase()}`).join(", ")}</p>
          </div>
        </div>
      </article>
    </main>
  );
}
