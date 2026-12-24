import Link from "next/link";
import { Icon } from "./icons";
import { CopyEmail } from "./copy-email";
import { resume, TRACKS } from "@/lib/resume";

/** Contact, on every page: the last thing you read is how to reach me. */
export function SiteFooter() {
  const { basics } = resume;
  return (
    <footer id="contact" className="contact">
      <div className="wrap">
        <h2>{basics.availability && "Hiring? "}I’d like to hear from you.</h2>
        <p className="contact-mail">
          <a href={`mailto:${basics.email}`}>{basics.email}</a>
        </p>
        <div className="actions">
          <CopyEmail email={basics.email} className="button" />
          {basics.profiles.map((p) => (
            <a key={p.network} href={p.url} className="button quiet" target="_blank" rel="noreferrer">
              {p.network} <Icon name="out" />
            </a>
          ))}
        </div>
        <div className="contact-foot">
          <p>{basics.availability && `${basics.availability}. `}Based in Accra, Ghana (GMT).</p>
          <p>
            CV: <Link href="/cv">General</Link>
            {TRACKS.map((t) => (
              <span key={t.id}>
                , <Link href={`/cv/${t.id}`}>{t.label}</Link>
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
