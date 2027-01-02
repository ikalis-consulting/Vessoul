// The map page's menus, built with React Aria. Loaded only when the map opens.
// The engine draws plain <select> menus. Each one is hidden here and given a better menu in its place,
// and a choice is passed back to it, so the engine's own rules still decide what happens.
// If this file cannot load, the plain menus stay and keep working.
// It also puts the county's details into tabs. Without it they show one after another.
import { createRoot, type Root } from "react-dom/client";
import { flushSync } from "react-dom";
import { Check, ChevronDown, Search } from "lucide-react";
import {
  Autocomplete,
  Button,
  Header,
  Input,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Popover,
  SearchField,
  Select,
  SelectValue,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  useFilter,
} from "react-aria-components";

type Item = { key: string; label: string; words: string };
type Group = { name: string; items: Item[] };
type Menu = { id: string; labelId: string; groups: Group[]; value: string; search: string };
type Props = Menu & { choose: (value: string) => void; opened: (open: boolean) => void };

/** The map page's menus, with the name of the search box for the long ones. */
const MENUS: Record<string, string> = { lay: "", cty: "Search counties", "lqr-t": "Search towns" };
/** Keys need a letter in front, because "nothing chosen yet" is an empty value. */
const keyOf = (value: string) => `v:${value}`;
const plain = (words: string) => words.replace(/[\s,]+/g, " ").trim();

function groupsOf(select: HTMLSelectElement): Group[] {
  const items = (from: ParentNode, place: string) =>
    [...from.querySelectorAll("option")].map((o) => ({
      key: keyOf(o.value),
      label: o.text,
      words: plain(`${o.text} ${place}`),
    }));
  const places = [...select.querySelectorAll("optgroup")];
  return places.length
    ? places.map((g) => ({ name: g.label, items: items(g, g.label) }))
    : [{ name: "", items: items(select, "") }];
}

function Option({ item }: { item: Item }) {
  return (
    <ListBoxItem id={item.key} textValue={item.words} className="mm-i">
      {({ isSelected }) => (
        <>
          <span>{item.label}</span>
          {isSelected ? <Check aria-hidden="true" /> : null}
        </>
      )}
    </ListBoxItem>
  );
}

function MapMenu({ id, labelId, groups, value, search, choose, opened }: Props) {
  const { contains } = useFilter({ sensitivity: "base" });
  const group = groups.find((g) => g.items.some((i) => i.key === keyOf(value)));
  const label = group?.items.find((i) => i.key === keyOf(value))?.label ?? "Choose";
  // Ten county names are in more than one state, so the closed menu names the state too.
  const shown = group?.name && group.items.length > 1 ? `${label}, ${group.name}` : label;
  const list = (
    <ListBox className="mm-l" renderEmptyState={() => <p>No match. Check the spelling.</p>}>
      {groups.map((g) =>
        g.name ? (
          <ListBoxSection key={g.name} id={g.name}>
            <Header className="mm-h">{g.name}</Header>
            {g.items.map((i) => (
              <Option key={i.key} item={i} />
            ))}
          </ListBoxSection>
        ) : (
          g.items.map((i) => <Option key={i.key} item={i} />)
        ),
      )}
    </ListBox>
  );
  return (
    <Select
      aria-labelledby={labelId}
      value={keyOf(value)}
      onChange={(key) => {
        // A browser's autofill can send a blank or unknown value. The engine has nothing to draw for those.
        if (groups.some((g) => g.items.some((i) => i.key === key))) choose(String(key).slice(2));
      }}
      onOpenChange={opened}
    >
      <Button id={id} className="mm-b">
        <SelectValue>{shown}</SelectValue>
        <ChevronDown aria-hidden="true" />
      </Button>
      <Popover className="mm-p" offset={6}>
        {search ? (
          <Autocomplete filter={(text, typed) => contains(text, plain(typed))}>
            {/* On a touch screen the keyboard would cover the list, so it waits for a tap. */}
            <SearchField
              aria-label={search}
              className="mm-s"
              autoFocus={!matchMedia("(pointer:coarse)").matches}
            >
              <Search aria-hidden="true" />
              <Input placeholder={search} />
            </SearchField>
            {list}
          </Autocomplete>
        ) : (
          list
        )}
      </Popover>
    </Select>
  );
}

/** The parts of a county's details, in order. A part the county does not have gets no tab. */
const PARTS = [
  { id: "questions", name: "Questions", find: ".iq" },
  { id: "ideas", name: "Ideas", find: ".lq:not(.lq-rent, .lq-meet)" },
  { id: "rents", name: "Rents", find: ".lq-rent" },
  { id: "meetings", name: "Meetings", find: ".lq-meet" },
];
type Part = (typeof PARTS)[number];

function CountyTabs({
  parts,
  chosen,
  choose,
}: {
  parts: Part[];
  chosen: string;
  choose: (id: string) => void;
}) {
  return (
    <Tabs shouldFocusWrap selectedKey={chosen} onSelectionChange={(key) => choose(String(key))}>
      <TabList aria-label="County details" className="mt-l">
        {parts.map((p) => (
          <Tab key={p.id} id={p.id} className="mt-t">
            {p.name}
          </Tab>
        ))}
      </TabList>
      {/* Every part stays on the page, because the engine draws and reads it. Only the chosen one shows. */}
      {parts.map((p) => (
        <TabPanel key={p.id} id={p.id} shouldForceMount className="mt-p">
          <div data-part={p.id} />
        </TabPanel>
      ))}
    </Tabs>
  );
}

/** `closed` runs when a menu shuts, so the page can draw anything that waited for it. */
export function createMapMenus(closed: () => void) {
  const live = new Map<string, { host: HTMLElement; root: Root; select: HTMLSelectElement }>();
  let openId = "";
  let tabs: { host: HTMLElement; root: Root } | undefined;
  let tab = PARTS[0]!.id;

  const dropTabs = () => {
    const root = tabs?.root;
    tabs = undefined;
    tab = PARTS[0]!.id;
    setTimeout(() => root?.unmount());
  };
  const syncTabs = (page: HTMLElement) => {
    const info = page.querySelector<HTMLElement>("#info");
    if (!info) {
      if (tabs) dropTabs();
      return;
    }
    const found = PARTS.flatMap((p) => {
      const el = [...info.children].find((c) => c.matches(p.find));
      return el ? [{ ...p, el }] : [];
    });
    // Already in their tabs, or nothing to show yet.
    if (!found.length) return;
    if (!tabs) {
      const host = document.createElement("div");
      tabs = { host, root: createRoot(host) };
    }
    const { host, root } = tabs;
    found[0]!.el.before(host);
    const draw = () =>
      root.render(
        <CountyTabs
          parts={found}
          // A county without the last chosen part starts at the first one.
          chosen={found.some((p) => p.id === tab) ? tab : found[0]!.id}
          choose={(id) => {
            tab = id;
            draw();
          }}
        />,
      );
    flushSync(draw);
    for (const p of found) host.querySelector(`[data-part="${p.id}"]`)!.replaceChildren(p.el);
  };

  const drop = (id: string) => {
    const root = live.get(id)?.root;
    live.delete(id);
    if (openId === id) openId = "";
    setTimeout(() => root?.unmount());
  };

  return {
    isOpen: () => openId !== "",
    /** Call after the page is redrawn: puts each menu back in place of its plain one. */
    sync(page: HTMLElement) {
      syncTabs(page);
      for (const [id, search] of Object.entries(MENUS)) {
        const select = page.querySelector<HTMLSelectElement>(`select#${id}`);
        if (!select) {
          const old = live.get(id);
          if (old && !old.host.isConnected) drop(id);
          continue;
        }
        // Someone is using the plain menu right now. It is replaced at the next redraw.
        if (select === document.activeElement) continue;
        const label = page.querySelector(`label[for="${id}"]`);
        if (label) label.id = `${id}-label`;
        let menu = live.get(id);
        if (!menu) {
          const host = document.createElement("div");
          host.className = "mm";
          menu = { host, root: createRoot(host), select };
          live.set(id, menu);
        }
        const now = menu;
        now.select = select;
        select.removeAttribute("id");
        select.hidden = true;
        select.before(now.host);
        flushSync(() =>
          now.root.render(
            <MapMenu
              id={id}
              labelId={`${id}-label`}
              groups={groupsOf(select)}
              value={select.value}
              search={search}
              choose={(value) => {
                now.select.value = value;
                now.select.dispatchEvent(new Event("change", { bubbles: true }));
              }}
              opened={(open) => {
                openId = open ? id : "";
                if (!open) closed();
              }}
            />,
          ),
        );
      }
    },
    dispose() {
      for (const id of [...live.keys()]) drop(id);
      if (tabs) dropTabs();
    },
  };
}
