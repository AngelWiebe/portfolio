import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";

import Experience from "../src/components/Experience";
import Header from "../src/components/Header";
import i18n from "../src/i18n";
import type ExperienceEntry from "../src/types/experience";

const projects = [
  { name: "Centable", slug: "centable" },
  { name: "Charmed Code", slug: "charmed-code", site: "https://charmedcode.ca/" },
  { name: "WildBalance", slug: "wildbalance" },
];

describe.each([
  { language: "en", home: "/", badge: "Case study", work: "Work" },
  { language: "fr", home: "/fr/", badge: "Étude de cas", work: "Projets" },
])("case studies in $language", ({ language, home, badge, work }) => {
  const locale = () => i18n.cloneInstance({ lng: language });
  const projectPath = (slug: string) => `${home}projects/${slug}/`;

  test.each(projects)("$name uses a direct card link with an accessible badge", ({ name, slug }) => {
    const localI18n = locale();
    const cards = localI18n.t("cards", { returnObjects: true }) as ExperienceEntry[];
    const project = cards.find(({ project_slug }) => project_slug === slug);
    expect(project).toBeDefined();
    const openDialog = vi.fn();

    render(
      <I18nextProvider i18n={localI18n}>
        <Experience experience={project!} onClick={openDialog} />
      </I18nextProvider>,
    );

    const card = screen.getByRole("link", { name });
    expect(card).toHaveAttribute("href", projectPath(slug));
    expect(card).toHaveAccessibleDescription(badge);
    expect(screen.queryByRole("button", { name })).toBeNull();
    card.addEventListener("click", (event) => event.preventDefault(), { once: true });
    card.click();
    expect(openDialog).not.toHaveBeenCalled();
  });

  test("keeps the language switch on the project and routes navigation home", () => {
    render(
      <I18nextProvider i18n={locale()}>
        <Header projectSlug="centable" />
      </I18nextProvider>,
    );

    const header = within(screen.getByRole("banner"));
    expect(header.getByRole("link", { name: "Angel Wiebe" })).toHaveAttribute("href", `${home}#`);
    expect(header.getByRole("link", { name: work })).toHaveAttribute("href", `${home}#work`);
    const english = header.getByRole("link", { name: /^EN / });
    const french = header.getByRole("link", { name: /^FR / });
    expect(english).toHaveAttribute("href", "/projects/centable/");
    expect(french).toHaveAttribute("href", "/fr/projects/centable/");
    expect(language === "en" ? english : french).toHaveAttribute("aria-current", "page");
    expect(language === "en" ? french : english).not.toHaveAttribute("aria-current");
  });

  test.each(projects)("$name includes its labeled project links in the static title box", ({ name, slug, site }) => {
    const html = readFileSync(`.${projectPath(slug)}index.html`, "utf8");
    const parsed = new DOMParser().parseFromString(html, "text/html");
    expect(parsed.documentElement.lang).toBe(language);
    const titleBox = parsed.querySelector<HTMLElement>(".case-study-intro");
    expect(titleBox).not.toBeNull();
    const intro = within(document.adoptNode(titleBox!));
    expect(intro.getByRole("heading", { level: 1, name })).toHaveTextContent(name);
    expect(intro.getByRole("link", { name: /GitHub/ })).toHaveAttribute(
      "href",
      `https://github.com/AngelWiebe/${slug}`,
    );
    const siteLink = intro.queryByRole("link", { name: /(?:Visit|Visiter) Charmed Code/ });
    if (site) {
      expect(siteLink).toHaveAttribute("href", site);
    } else {
      expect(siteLink).toBeNull();
    }
  });
});
