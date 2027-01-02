import { Link } from "@tanstack/react-router";

/** The public pages, flattened for the raw Atlas shell's consistency test. */
export const PAGES = [
  ["/", "Bookshelf"],
  ["/map", "Map"],
  ["/rank", "Rank"],
  ["/decision-room", "Decision room"],
  ["/results", "Results"],
  ["/studio", "Studio"],
  ["/experiment/common-ground", "Experiment"],
] as const;

type Page = (typeof PAGES)[number];
type PageGroup = {
  label: string;
  section: "rank" | "studio";
  links: readonly { page: Page; description: string }[];
};

export const PAGE_GROUPS: readonly PageGroup[] = [
  {
    label: "Rank",
    section: "rank",
    links: [
      { page: PAGES[2], description: "Choose which community decision comes first." },
      { page: PAGES[3], description: "Compare the options for one question." },
    ],
  },
  {
    label: "Studio",
    section: "studio",
    links: [
      { page: PAGES[5], description: "Set up a decision and keep a record." },
      { page: PAGES[6], description: "Try a made-up decision. Nothing is saved." },
    ],
  },
];

function PageLink({ page, current, router }: { page: Page; current: string; router: boolean }) {
  const [href, name] = page;
  const props = { "aria-current": href === current ? ("page" as const) : undefined };
  return router ? (
    <Link to={href} {...props}>
      {name}
    </Link>
  ) : (
    <a href={href} {...props}>
      {name}
    </a>
  );
}

function Group({ group, current, router }: { group: PageGroup; current: string; router: boolean }) {
  return (
    <details className="navgroup" name="site-pages" data-section={group.section}>
      <summary>
        {group.label}
        <span className="navchev" aria-hidden="true">
          ⌄
        </span>
      </summary>
      <div className="navcards">
        {group.links.map(({ page, description }) => (
          <div className="navcard" key={page[0]}>
            <PageLink page={page} current={current} router={router} />
            <span>{description}</span>
          </div>
        ))}
      </div>
    </details>
  );
}

/** Plain links in the experiment preserve its unsaved-answer warning; the 404 page uses router links. */
export function PageLinks({ current = "", router = false }: { current?: string; router?: boolean }) {
  return (
    <>
      {PAGES.slice(0, 2).map((page) => (
        <PageLink key={page[0]} page={page} current={current} router={router} />
      ))}
      <Group group={PAGE_GROUPS[0]!} current={current} router={router} />
      <PageLink page={PAGES[4]} current={current} router={router} />
      <Group group={PAGE_GROUPS[1]!} current={current} router={router} />
    </>
  );
}
