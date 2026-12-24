# Portfolio

Personal portfolio for Ayomide Abikoye, CS undergrad at Academic City University.

**Live:** https://ayomide-abikoye.vercel.app

## How content updates

Nothing here needs editing by hand.

### Projects: from each repo, every 15 minutes

Any public repo under [Abiks06](https://github.com/Abiks06) tagged with the `portfolio` topic gets a place on the home page and a case study of its own: description, homepage, stars, languages and topics come from GitHub. The repo can describe its own card in `.github/portfolio.json` (every field optional):

```json
{
  "name": "PlateSight: License Plate Detection",
  "featured": true,
  "startDate": "2026-10",
  "highlights": ["One line per highlight."],
  "keywords": ["Python", "ONNX"],
  "tracks": ["ml", "fullstack"],
  "metrics": [{ "value": "79%", "label": "of 310 Ghanaian plates read exactly", "headline": "Ghanaian plates read exactly" }],
  "pipeline": ["Photo or webcam", "Detector", "Plate reader", "Format decoder"],
  "decisions": [{ "choice": "Float16 weights", "over": "INT8 quantisation", "because": "INT8 lost 10 points; float16 halved downloads." }],
  "image": "https://… (optional: otherwise the card shows a screenshot of the live demo)",
  "screenshot": { "waitForHidden": ".loading", "delay": 3000 }
}
```

`tracks` (`backend`, `fullstack`, `ml`) drive the tailored CVs. `metrics`, `pipeline` and `decisions` make up the project's case study at `/work/<repo>`; the first metric also appears with the project on the home page. Keep them to what the repo's README can back up.

So adding a project is: push the repo, add the `portfolio` topic and, optionally, that file. The site picks it up within 15 minutes (or straight away via `/api/revalidate?secret=<REVALIDATE_SECRET>`); no change to this repo, no redeploy. A project without a repo can still go in `content/resume.json` under `projects`, and an entry there with a `repo` field overrides that repo's file field by field.

### Credentials: an issue form, or your LinkedIn export

Education, experience, leadership, certificates and skills live in `content/resume.json` ([JSON Resume](https://jsonresume.org/schema) format). Two ways to update it without touching the file:

- **One change, from anywhere:** [open a Credential issue](https://github.com/Abiks06/portfolio/issues/new?template=credential.yml) (works in the GitHub mobile app). The `Apply credential` workflow adds, updates or removes the entry, commits it (which redeploys the site), replies and closes the issue. Existing entries are matched by title and organization, loosely ("Ecobank Ghana" finds "Ecobank Ghana (eProcess)"), and only the fields you fill in change. If something's invalid it says so on the issue; edit the issue to retry. Only issues opened by the repo owner are applied.
- **Everything from LinkedIn:** LinkedIn has no API for personal profiles, so request your data (LinkedIn → Settings → Data privacy → Get a copy of your data) and run the importer on the zip it emails you:

  ```bash
  npm run import:linkedin -- ~/Downloads/Basic_LinkedInDataExport.zip --dry-run
  npm run import:linkedin -- ~/Downloads/Basic_LinkedInDataExport.zip
  ```

  It adds new positions, education and certifications, fills in fields the site is missing and lists anything that differs, without touching the highlights written here. `--overwrite` takes LinkedIn's dates and locations instead; `--skills` adds LinkedIn skills the site doesn't list under "More". The zip is read in memory and never extracted; it also contains your messages and contacts, so don't commit it. Review `git diff`, then commit and push.

## Stack

Next.js (App Router) · React · TypeScript · plain CSS · canvas, with no UI or animation library · deployed on Vercel. GitHub data is pre-rendered and re-checked every 15 minutes, so a newly tagged repo appears with no per-repo setup. For an immediate refresh, open `/api/revalidate?secret=<REVALIDATE_SECRET>`.

### Screenshots of each live demo

`.github/workflows/screenshots.yml` runs `scripts/capture-screenshots.mjs` daily: headless Chrome opens every tagged project's homepage, and the images (2560×1600 WebP) are published to the `screenshots` branch as a single force-pushed commit. The site serves them from that commit on raw.githubusercontent.com. A capture that never reaches its ready state is dropped and the previous image is kept, so a loading screen never replaces a real screenshot.

A project tunes its capture with a `screenshot` block in its card file: `path`, `waitFor`, `waitForHidden`, `click`, `delay`, `colorScheme`, `hide` and `skip` (see the script's header). Two need a real machine and are refreshed locally:

- `"gpu": true` for scenes CI can't render (the ATM's Spline scene is WebGPU-only); CI keeps the last image.
- `"login": {...}` for apps behind sign-in. Credentials come only from `SHOT_LOGIN_<SLUG>="email:password"`, never from the card. Issue Logger is captured from a local copy running its own seed data:

```bash
SHOT_LOGIN_ISSUE_LOGGER="ada@demo.test:demo-password-1" CHROME_PATH="<chrome or edge>" npm run screenshots -- ./shots --base issue-logger=http://localhost:3000
```

Then publish `./shots` to the `screenshots` branch (or run the workflow, which keeps everything it can't capture).

## Design

Plain on purpose: a recruiter should know who I am, what I study, where I've worked and what I'm looking for before they scroll. Colour marks projects, links and warnings, and the one showpiece is a small working cash machine. `src/app/globals.css` holds every colour, size and breakpoint.

- **Colours:** petrol for the page, vermilion for focus and selection. Each project gets its own ink from `src/lib/ink.ts`, which also sets the order they appear in.
- **Type:** Science Gothic for headings, Atkinson Hyperlegible Next for text. Both are in `src/app/fonts` under the OFL. Science Gothic is cut down to basic Latin, weights 600 to 900 and widths 75 to 118%; for anything beyond that, make a new cut from the [original](https://github.com/googlefonts/science-gothic).

## Features

- **A working cash machine** beside the introduction (`src/components/cash-machine.tsx`), cut down from the ATM simulator: three wrong PINs and the card is kept. The screen gives the PIN away, and entering it offers the CV.
- **Every project in full on the home page**, each with a case study: what it does, what was measured, and what was chosen over what.
- **Skills with receipts:** each skill lists the jobs and projects that use it, worked out from the same data (`src/lib/evidence.ts`).
- **Dark mode** follows the system until the visitor picks one, then remembers it.
- **Printable CV** at [/cv](https://ayomide-abikoye.vercel.app/cv), generated from `resume.json` and the featured projects; "Save as PDF" gives a clean two-page A4. Role-tailored versions at [/cv/backend](https://ayomide-abikoye.vercel.app/cv/backend), [/cv/fullstack](https://ayomide-abikoye.vercel.app/cv/fullstack) and [/cv/ml](https://ayomide-abikoye.vercel.app/cv/ml) are each written for that role: their own summary, section order, projects, bullets, skills and certificates, from `cvs` in `resume.json`. Bullets are picked by a phrase they contain, and the build warns if a phrase stops matching.

## Keeping it current

Nothing in the code depends on the year. When something changes, edit `content/resume.json`:

- **Graduating:** `label` and `summary` under `basics` say undergraduate and student.
- **Starting a job:** add it to `work` without an `endDate`, and it also shows as "Now" at the top of the home page.
- **No longer looking:** change or delete `availability`; the "Looking for" row and "Hiring?" go with it.

## Motion

Very little: a project's panel grows into its case study (View Transitions). Nothing runs while the page is idle. With `prefers-reduced-motion` everything appears in its final state.

## Setup

1. Use Node 24 (see `.nvmrc`).
2. Copy `.env.example` to `.env.local` and add a read-only GitHub token.
3. `npm install` then `npm run dev`.
