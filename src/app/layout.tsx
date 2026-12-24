import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { themeScript } from "@/components/theme";
import { resume } from "@/lib/resume";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// Descends from Bank Gothic; its contrast axis draws the figures.
// Cut down to the letters, weights and widths used here (156 KB to about a third of that).
const display = localFont({
  src: "./fonts/science-gothic.woff2",
  variable: "--font-science",
  weight: "600 900",
  declarations: [{ prop: "font-stretch", value: "75% 118%" }],
});
// Drawn so that 0/O and 1/l/I can't be confused, which suits someone who reads number plates.
const text = localFont({ src: "./fonts/atkinson-hyperlegible-next.woff2", variable: "--font-atkinson", weight: "200 800" });

const title = `${resume.basics.name} · ${resume.basics.label}`;
const description =
  "I build software for places where mistakes are expensive. Computer Science at Academic City University, Accra, and internships at Ecobank, Access Bank and Stanbic: Spring Boot backends, secure full-stack apps and applied ML.";

// The share image comes from app/opengraph-image.png.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    title,
    description,
    siteName: resume.basics.name,
    firstName: "Ayomide",
    lastName: "Abikoye",
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1f5f3" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1513" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme script sets data-theme before React hydrates.
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${display.variable} ${text.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main" className="skip">
          Skip to the content
        </a>
        {children}
      </body>
    </html>
  );
}
