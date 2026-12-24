import Link from "next/link";
import { CashMachine } from "@/components/cash-machine";
import { CopyEmail } from "@/components/copy-email";
import { Icon } from "@/components/icons";
import { Projects } from "@/components/projects";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { evidenceFor } from "@/lib/evidence";
import { getProjects } from "@/lib/github";
import { onShow, shortName } from "@/lib/ink";
import { formatDate, formatRange, repoSlug, resume } from "@/lib/resume";
import { SITE_URL } from "@/lib/site";

/** The order that fills three columns evenly. */
const SHELF = ["Languages", "Data", "Frontend", "Backend", "Testing", "Infrastructure"];

export default async function Home() {
  const projects = onShow(await getProjects());
  const { basics, work, education, leadership, skills, certificates, languages } = resume;
  const [first, ...rest] = basics.name.split(" ");
  const github = basics.profiles.find((p) => p.network === "GitHub");
  const [school] = education;
  const simulator = projects.find((p) => p.slug === "atm-interface-simulator");
  const job = work.find((w) => !w.endDate);
  const lookingFor = basics.availability?.replace(/^open to /i, "");

  const withProof = (names: string[]) => names.map((skill) => ({ skill, proof: evidenceFor(skill, resume, projects) }));
  const proven = (names: string[]) => withProof(names).filter((s) => s.proof.length > 0);
  const unproven = (names: string[]) => withProof(names).flatMap((s) => (s.proof.length ? [] : [s.skill]));

  // schema.org Person, so search engines can show a rich result for the name.
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: basics.name,
    url: SITE_URL,
    email: `mailto:${basics.email}`,
    jobTitle: basics.label,
    image: basics.image,
    address: { "@type": "PostalAddress", addressLocality: basics.location.city, addressCountry: basics.location.countryCode },
    alumniOf: { "@type": "CollegeOrUniversity", name: school.institution },
    knowsAbout: skills.flatMap((s) => s.keywords).slice(0, 20),
    sameAs: basics.profiles.map((p) => p.url),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Escape "<" so no string in the data can close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }}
      />
      <SiteHeader home />
      <main id="main">
        <section id="top" className="wrap hero" aria-label="Introduction">
          <div className="hero-text">
            <h1>
              {first} <span>{rest.at(-1)}</span>
            </h1>
            <p className="hero-line">I build software for places where mistakes are expensive.</p>
            <dl className="facts">
              {job && (
                <div>
                  <dt>Now</dt>
                  <dd>
                    {job.position}, {job.name}
                  </dd>
                </div>
              )}
              <div>
                <dt>Degree</dt>
                <dd>
                  {school.studyType} {school.area}, {school.institution}
                  <br />
                  Class of {school.endDate?.slice(0, 4)}
                  {school.score && `, ${school.score}`}
                </dd>
              </div>
              <div>
                <dt>Interned at</dt>
                <dd>Ecobank and Stanbic (software engineering) and Access Bank (IT)</dd>
              </div>
              <div>
                <dt>Working in</dt>
                <dd>Java and Spring Boot, React and Next.js, Python and machine learning</dd>
              </div>
              {lookingFor && (
                <div>
                  <dt>Looking for</dt>
                  <dd>{lookingFor[0].toUpperCase() + lookingFor.slice(1)}</dd>
                </div>
              )}
            </dl>
            <div className="actions">
              <a href="#work" className="button">
                See my work
              </a>
              <Link href="/cv" className="button quiet">
                Read my CV
              </Link>
              <CopyEmail email={basics.email} />
            </div>
          </div>
          <CashMachine simulator={simulator && `/work/${simulator.slug}`} />
        </section>

        <section id="work" className="wrap section">
          <h2>Work</h2>
          {projects.length > 0 ? (
            <Projects projects={projects} />
          ) : (
            <p className="empty">
              GitHub isn’t answering right now, so the projects can’t load here. They’re all on <a href={github?.url}>my GitHub profile</a>.
            </p>
          )}
        </section>

        <section id="experience" className="wrap section">
          <h2>Experience</h2>
          <ol className="jobs">
            {work.map((w) => (
              <li key={`${w.name}-${w.startDate}`}>
                <p className="job-when">{formatRange(w.startDate, w.endDate)}</p>
                <div className="job">
                  <h3>{w.position}</h3>
                  <p className="job-org">{w.name}</p>
                  {w.summary && <p className="job-summary">{w.summary}</p>}
                  <ul>
                    {w.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                  {!!w.keywords?.length && <p className="job-tech">{w.keywords.join(", ")}</p>}
                </div>
              </li>
            ))}
          </ol>

          <h3 className="sub">Teams I’ve led</h3>
          <div className="teams">
            {leadership.map((role) => {
              const project = role.repo ? projects.find((p) => p.slug === repoSlug(role.repo!)) : undefined;
              const [title, subject] = role.position.split(" · ");
              return (
                <article key={role.position}>
                  <h4>{subject ?? title}</h4>
                  <p className="job-org">
                    {title} of {role.teamSize}, {role.organization}, {formatRange(role.startDate, role.endDate)}
                  </p>
                  <ul>
                    {role.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                  {project && (
                    <Link href={`/work/${project.slug}`} prefetch className="text-link">
                      Read about {shortName(project.name)} <Icon name="arrow" />
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section id="education" className="wrap section">
          <h2>Education and skills</h2>
          <div className="schools">
            {education.map((e) => (
              <article key={e.institution}>
                <h3>{e.institution}</h3>
                <p className="job-org">
                  {e.studyType} {e.area}, {formatRange(e.startDate, e.endDate)}
                </p>
                {e.score && <p>Cumulative weighted average {e.score.replace(/[^\d.]/g, "")}</p>}
                {e.courses && <p className="courses">{e.courses.join(", ")}</p>}
              </article>
            ))}
          </div>

          <h3 className="sub">Skills, and where I’ve used them</h3>
          <div className="skills">
            {[...skills]
              .sort((a, b) => SHELF.indexOf(a.name) - SHELF.indexOf(b.name))
              .filter((s) => s.name !== "Analytical")
              .map((group) => (
                <section key={group.name}>
                  <h4>{group.name}</h4>
                  <ul>
                    {proven(group.keywords).map(({ skill, proof }) => (
                      <li key={skill}>
                        <span>{skill}</span>
                        <small>
                          {proof.slice(0, 4).map((p, i) => (
                            <span key={p.label}>
                              {i > 0 && ", "}
                              {p.href ? <Link href={p.href}>{p.label}</Link> : p.label}
                            </span>
                          ))}
                        </small>
                      </li>
                    ))}
                    {unproven(group.keywords).length > 0 && <li className="also">Also {unproven(group.keywords).join(", ")}</li>}
                  </ul>
                </section>
              ))}
          </div>

          <div className="about-end">
            <section>
              <h3 className="sub">Certificates</h3>
              <ul className="certs">
                {certificates.map((c) => (
                  <li key={c.name}>
                    {c.url ? (
                      <a href={c.url} target="_blank" rel="noreferrer">
                        {c.name}
                      </a>
                    ) : (
                      <span>{c.name}</span>
                    )}
                    <span>
                      {c.issuer.replace(" · ", ", ")}
                      {c.date && `, ${formatDate(c.date)}`}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="sub">I speak</h3>
              <ul className="certs">
                {languages.map((l) => (
                  <li key={l.language}>
                    <span>{l.language}</span>
                    <span>{l.fluency}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
