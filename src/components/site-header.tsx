import Link from "next/link";
import { resume } from "@/lib/resume";
import { ThemeSwitch } from "./theme";

const LINKS = [
  ["Work", "/#work"],
  ["Experience", "/#experience"],
  ["Education", "/#education"],
  ["Contact", "/#contact"],
] as const;

export function SiteHeader({ home = false }: { home?: boolean }) {
  const [first, ...rest] = resume.basics.name.split(" ");
  return (
    <header className="site-header">
      <Link href={home ? "#top" : "/"} className="site-name">
        {first} {rest.at(-1)}
      </Link>
      <nav aria-label="Main">
        <ul>
          {LINKS.map(([label, href]) => (
            <li key={label}>
              <Link href={home ? href.slice(1) : href}>{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <ThemeSwitch />
    </header>
  );
}
