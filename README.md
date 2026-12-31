# Angel Wiebe’s portfolio

A bilingual software development portfolio built with React, TypeScript, Vite, and Material UI. It includes work experience, project case studies, silent video demos, and downloadable résumés in English and French. The site is available in [English](https://angelwiebe.ca/) and [French](https://angelwiebe.ca/fr/).

## Local development

Use Node.js 20 or later and npm. From the repository root, install the locked dependencies and start the development server.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Use `/` for English and `/fr/` for French.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run ESLint. |
| `npm test -- --run` | Run Vitest once. Run `npm test` for watch mode. |
| `npm run test:coverage` | Run Vitest and generate a coverage report in `coverage/`. |
| `npm run test:smoke` | Run Chromium smoke tests against the built site. |
| `npm run build` | Type-check the project and build the static site into `dist/`. |
| `npm run preview` | Serve the contents of `dist/` locally after building. |

Use the production preview to check résumé downloads and video playback before publishing.

## Case studies

Centable, Charmed Code, and WildBalance have dedicated pages in English at `/projects/<slug>/` and in French at `/fr/projects/<slug>/`. Their cards carry a case-study badge and link directly to the matching page.

Edit the case-study copy and metadata in [`projects/`](projects/) and [`fr/projects/`](fr/projects/). The pages share the portfolio header, theme selector, and floral backdrop. Their content and GitHub and website links are available in the initial HTML. Update both language versions when editing a case study. When adding a case study, register both pages in [`vite.config.ts`](vite.config.ts), add their URLs to the [sitemap](public/sitemap.xml), and set the card’s `project_slug` in [`src/i18n.js`](src/i18n.js).

## Test coverage

Run `npm run test:coverage` and open `coverage/index.html` for the per-file report. GitHub Actions uploads the same report as the `vitest-coverage` artifact on successful coverage runs. It measures the Vitest suite. [Case-study unit tests](tests/CaseStudy.test.tsx) cover localized card links, accessible badges, header navigation, and the external links in the static title boxes. Playwright runs separately.

## Browser smoke tests

GitHub Actions runs lint, unit tests, the production build, and Chromium smoke tests on source pushes and pull requests. The smoke tests cover résumé downloads, all four video previews, dialog focus restoration, language switching and browser history, localized search metadata without JavaScript, and direct navigation to all six case-study pages. They also check that the floral background stays fixed, section links remain visible below the sticky header, and enlarged text remains usable on short screens.

To run them locally:

```sh
npx playwright install --no-shell chromium
npm run build
npm run test:smoke
```

## Update portfolio content

- Edit [`src/i18n.js`](src/i18n.js) to update the bio, skills, work history, or projects. Keep the English and French entries in sync.
- Store project videos in [`src/assets/previews/`](src/assets/previews/), import them in `src/i18n.js`, and include a description of what happens on screen in both languages via `preview_description`.
- Store résumé PDFs in [`src/assets/`](src/assets/) and update the English and French imports in [`Header.tsx`](src/components/Header.tsx) if the filenames change. The download follows the selected language.

## Search and language pages

Vite builds separate English and French pages from [`index.html`](index.html) and [`fr/index.html`](fr/index.html). Each has its own title, description, canonical URL, and social preview metadata. Both pages provide reciprocal language links for search engines and include a project and experience overview in the initial HTML. The [sitemap](public/sitemap.xml) lists both canonical URLs and is advertised in [`robots.txt`](public/robots.txt).

When changing featured projects or the professional summary, update the static overviews in both HTML files alongside the translations in `src/i18n.js`.

## Accessibility

The language switcher links to separate pages, works without JavaScript, and identifies the current language to assistive technology. Each page declares its document language in HTML. Keyboard users can skip to the main content, follow case-study cards with Enter, and open dialog cards with Enter or Space. The dialogs have visible Close and Back to project buttons. These buttons and Escape restore focus to the control that opened the active dialog. Anchor navigation and dialogs honor the system’s reduced-motion setting, and each silent preview has a text description in both languages.

The header stays pinned when there is room for content below it. On short viewports with enlarged text, it scrolls with the page so the navigation remains reachable.

Local testing on macOS has covered Chromium, Firefox, and WebKit, with iPhone and Pixel landscape emulation at 200% text size. Automated axe scans found no violations in the English and French desktop and mobile views or the open project dialogs. A case-study audit found no automated axe violations. Targeted checks verified keyboard focus, 200% text resizing, and AA contrast for the sampled text in both themes. Screen-reader behavior, PDF reading order, and native device behavior remain unverified.

## Deploy to GitHub Pages

The deployment uses the `gh-pages` branch and the custom domain in [`CNAME`](CNAME). With push access to the repository, run:

```sh
npm run deploy
```

The `predeploy` script builds the site, copies `CNAME` into `dist/`, and creates `dist/.nojekyll`. The deploy script then publishes `dist/` to GitHub Pages.
