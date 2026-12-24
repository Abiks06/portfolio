import type { Metadata } from "next";
import Link from "next/link";
import { Plate } from "@/components/plate";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Page not found · Ayomide Abikoye" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="void" data-ink="vermilion">
        <Plate seed={404} at={[0.78, 0.55, 0.6]} />
        <div className="wrap">
          <h1>Void</h1>
          <p>There’s no page at this address. It may have moved, or the link was mistyped.</p>
          <div className="actions">
            <Link href="/" className="button">
              Go to the home page
            </Link>
            <Link href="/#work" className="button quiet">
              See the work
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
