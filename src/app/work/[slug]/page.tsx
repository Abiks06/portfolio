import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { Icon } from "@/components/icons";
import { Plate } from "@/components/plate";
import { Shot } from "@/components/shot";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { employerName } from "@/lib/evidence";
import { getProjects } from "@/lib/github";
import { denomination, inkOf, onShow, seedOf, shortName } from "@/lib/ink";
import { formatDate, formatRange, repoSlug, resume } from "@/lib/resume";

// Every project is prerendered and the links to them prefetch the whole page, so there is no shell to stream.
export const instant = false;

export async function generateStaticParams() {
  const projects = await getProjects();
  // At least one entry is required; if GitHub is down at build time this one resolves to the 404 page.
  return projects.length ? projects.map((p) => ({ slug: p.slug })) : [{ slug: "unavailable" }];
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getProjects()).find((p) => p.slug === slug);
  if (!project) return { title: "Project not found" };
  const title = `${shortName(project.name)} · ${resume.basics.name}`;
  const description = project.description ?? undefined;
  return { title, description, alternates: { canonical: `/work/${slug}` }, openGraph: { title, description, url: `/work/${slug}` } };
}

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const projects = onShow(await getProjects());
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];
  const top = denomination(p);
  const bytes = p.languages.reduce((sum, l) => sum + l.bytes, 0);
  const jobs = resume.work.flatMap((w) => (w.related ?? []).filter((r) => repoSlug(r.repo) === slug).map((r) => ({ ...r, at: employerName(w.name) })));
  const team = resume.leadership.find((l) => l.repo && repoSlug(l.repo) === slug);

  return (
    <>
      <SiteHeader />
      <main id="main" className="case" data-ink={inkOf(slug)}>
        <ViewTransition name={`note-${slug}`} share="note-morph" default="none">
          <header className="case-head">
            <Plate seed={seedOf(slug)} at={[0.88, 0.45, 0.52]} />
            <div className="wrap">
              <Link href="/#work" className="text-link">
                <Icon name="back" /> All work
              </Link>
              <h1>{shortName(p.name)}</h1>
              <p className="case-about">{p.description}</p>
              <p className="case-figure">
                <strong>{top.value}</strong> <span>{top.label}</span>
              </p>
              <div className="actions">
                {p.homepage && (
                  <a href={p.homepage} className="button" target="_blank" rel="noreferrer">
                    Open the live demo <Icon name="out" />
                  </a>
                )}
                {p.url && (
                  <a href={p.url} className="button quiet" target="_blank" rel="noreferrer">
                    Read the source <Icon name="out" />
                  </a>
                )}
              </div>
            </div>
          </header>
        </ViewTransition>

        <div className="wrap case-body">
          {p.image && <Shot src={p.image} alt={`Screenshot of ${shortName(p.name)}`} sizes="(max-width: 1300px) 94vw, 1240px" eager />}

          {p.highlights.length > 0 && (
            <section className="case-row">
              <h2>What it does</h2>
              <ul className="case-points">
                {p.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </section>
          )}

          {p.metrics.length > 1 && (
            <section className="case-row">
              <h2>What I measured</h2>
              <dl className="case-metrics">
                {p.metrics.map((m) => (
                  <div key={m.label}>
                    <dt>{m.label}</dt>
                    <dd>{m.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {p.pipeline.length > 0 && (
            <section className="case-row">
              <h2>How it flows</h2>
              <ol className="case-flow">
                {p.pipeline.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>
          )}

          {p.decisions.length > 0 && (
            <section className="case-row">
              <h2>What I chose, and why</h2>
              <ul className="case-choices">
                {p.decisions.map((d) => (
                  <li key={d.choice}>
                    <h3>{d.choice}</h3>
                    <p className="over">
                      instead of <s>{d.over}</s>
                    </p>
                    <p>{d.because}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="case-row">
            <h2>The details</h2>
            <dl className="case-facts">
              {p.keywords.length > 0 && (
                <div>
                  <dt>Built with</dt>
                  <dd>{p.keywords.join(", ")}</dd>
                </div>
              )}
              {bytes > 0 && (
                <div>
                  <dt>Code</dt>
                  <dd>
                    {p.languages
                      .map((l) => ({ name: l.name, share: Math.round((l.bytes / bytes) * 100) }))
                      .filter((l) => l.share >= 2)
                      .map((l) => `${l.name} ${l.share}%`)
                      .join(", ")}
                  </dd>
                </div>
              )}
              {team && (
                <div>
                  <dt>Team</dt>
                  <dd>
                    {team.position.split(" · ")[0]} of {team.teamSize}, {formatRange(team.startDate, team.endDate)}
                  </dd>
                </div>
              )}
              {jobs.map((j) => (
                <div key={j.at}>
                  <dt>Same ground as {j.at}</dt>
                  <dd>{j.shared[0].toUpperCase() + j.shared.slice(1)}</dd>
                </div>
              ))}
              {p.pushedAt && (
                <div>
                  <dt>Last updated</dt>
                  <dd>{formatDate(p.pushedAt.slice(0, 7))}</dd>
                </div>
              )}
            </dl>
          </section>
        </div>

        {next.slug !== slug && (
          <Link href={`/work/${next.slug}`} prefetch className="case-next" data-ink={inkOf(next.slug)}>
            <Plate seed={seedOf(next.slug)} at={[0.84, 0.6, 1.1]} />
            <span className="wrap">
              <span>Next project</span>
              <strong>{shortName(next.name)}</strong>
            </span>
          </Link>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
