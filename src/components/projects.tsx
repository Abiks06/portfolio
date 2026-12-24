import Link from "next/link";
import { ViewTransition } from "react";
import type { Project } from "@/lib/github";
import { denomination, inkOf, shortName } from "@/lib/ink";
import { Icon } from "./icons";
import { Shot } from "./shot";

/** Every project in full, one row each: nothing to open before you can read what it is. */
export function Projects({ projects }: { projects: Project[] }) {
  return (
    <ol className="projects">
      {projects.map((p, i) => {
        const name = shortName(p.name);
        const proof = denomination(p);
        const tech = p.keywords.length ? p.keywords : p.languages.map((l) => l.name);
        const page = `/work/${p.slug}`;
        return (
          <li key={p.slug} data-ink={inkOf(p.slug)}>
            <div className="project-text">
              <h3>
                <Link href={page} prefetch>
                  {name}
                </Link>
              </h3>
              <p>{p.description ?? p.highlights[0]}</p>
              <p className="project-proof">
                <strong>{proof.value}</strong> {proof.label}
              </p>
              {tech.length > 0 && <p className="project-tech">{tech.slice(0, 5).join(", ")}</p>}
              <p className="project-links">
                <Link href={page} prefetch className="text-link" aria-label={`Case study: ${name}`}>
                  Case study <Icon name="arrow" />
                </Link>
                {p.homepage && (
                  <a href={p.homepage} className="text-link" target="_blank" rel="noreferrer" aria-label={`Live demo: ${name}`}>
                    Live demo <Icon name="out" />
                  </a>
                )}
                {p.url && (
                  <a href={p.url} className="text-link" target="_blank" rel="noreferrer" aria-label={`Source: ${name}`}>
                    Source <Icon name="out" />
                  </a>
                )}
              </p>
            </div>
            {p.image && (
              <ViewTransition name={`note-${p.slug}`} share="note-morph" default="none">
                {/* The heading above is the same link, so this one stays out of the tab order. */}
                <Link href={page} prefetch className="project-shot" tabIndex={-1} aria-hidden="true">
                  <Shot src={p.image} alt="" sizes="(max-width: 860px) 88vw, 600px" eager={i === 0} />
                </Link>
              </ViewTransition>
            )}
          </li>
        );
      })}
    </ol>
  );
}
