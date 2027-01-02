// Checks the project's Markdown: links, anchors, rule numbers, the conformance summary and worked rankings.
// Run: node scripts/check-docs.mjs   (no install needed)
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { groupOrder } from "../src/atlas/ranking.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const files = [
  "README.md",
  "AGENTS.md",
  "CLAUDE.md",
  "TESTING.md",
  "CONTRIBUTING.md",
  "SECURITY.md",
  "CHANGELOG.md",
  ...readdirSync(join(root, "docs"), { recursive: true })
    .filter((f) => f.endsWith(".md"))
    .map((f) => `docs/${f.replaceAll("\\", "/")}`),
];
const read = (file) => readFileSync(join(root, file), "utf8");
const problems = [];
const report = (file, message) => problems.push(`${file}: ${message}`);

const withoutCode = (text) => text.replace(/^```[\s\S]*?^```/gm, "");
// GitHub's heading anchors: lower case, punctuation removed, spaces to hyphens, repeats numbered.
const anchors = (file) => {
  const seen = new Map();
  return new Set(
    [...withoutCode(read(file)).matchAll(/^#{1,6} (.+)$/gm)].map(([, title]) => {
      const slug = title
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s_-]/gu, "")
        .trim()
        .replace(/\s/g, "-");
      const n = seen.get(slug) ?? 0;
      seen.set(slug, n + 1);
      return n ? `${slug}-${n}` : slug;
    }),
  );
};

let links = 0;
for (const file of files) {
  for (const [, target] of withoutCode(read(file)).matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(https?:|mailto:)/.test(target)) continue;
    links++;
    const [path, anchor] = target.split("#");
    const full = path ? resolve(root, dirname(file), decodeURI(path)) : join(root, file);
    if (!existsSync(full)) report(file, `broken link ${target}`);
    else if (anchor && full.endsWith(".md") && !anchors(relative(root, full)).has(anchor))
      report(file, `no heading for ${target}`);
  }
}

// A rule is defined where its number opens a table row or a line.
const RULE = /\b(?:DR|ROLE|ARTI|SEC|CON|DES|A11Y|PAGE|WORD|LATER|MEAS|WORK)-\d\d\b/g;
const defined = new Map();
for (const file of ["docs/RULES.md", "docs/PILOT.md", "CONTRIBUTING.md"]) {
  for (const [, id] of read(file).matchAll(/^(?:\| )?`([A-Z0-9]+-\d\d)`/gm)) {
    if (defined.has(id)) report(file, `${id} is defined twice`);
    defined.set(id, file);
  }
}
for (const file of files)
  for (const id of new Set(read(file).match(RULE) ?? []))
    if (!defined.has(id)) report(file, `${id} is not a rule`);

// Every required rule has one status, and the summary adds up.
const conformance = read("docs/CONFORMANCE.md");
const required = [...defined.keys()].filter((id) => /^(DR|ROLE|ARTI|SEC|A11Y)-/.test(id));
const marks = ["✅", "🟡", "❌", "⬜", "❔"];
const rows = [...conformance.matchAll(/^\| `([A-Z0-9]+-\d\d)` \| (✅|🟡|❌|⬜|❔) /gmu)];
for (const id of required) {
  const n = rows.filter((r) => r[1] === id).length;
  if (n !== 1) report("docs/CONFORMANCE.md", `${id} has ${n} status rows, expected 1`);
}
const summary = conformance
  .match(/<!-- check:summary -->\n.*\n.*\n\| (.+) \|/)?.[1]
  .split(" | ")
  .map(Number);
const counted = [required.length, ...marks.map((m) => rows.filter((r) => r[2] === m).length)];
if (String(summary) !== String(counted))
  report("docs/CONFORMANCE.md", `summary says ${summary}, the rows say ${counted}`);

// Worked rankings are run through the app's own function, so the docs can't drift from the code.
let examples = 0;
for (const file of files) {
  for (const [, block] of read(file).matchAll(
    /<!-- check:ranking -->\n```text\n([\s\S]*?)\n```/g,
  )) {
    examples++;
    const [ballots = "", ...expected] = block.split("\n");
    const people = ballots.split(" ").map((order) => ({ order: [...order] }));
    const actual = groupOrder(people, [...(people[0]?.order ?? [])].sort()).map(
      (o) => `${o.place} ${o.id} ${o.avg.toFixed(1)}`,
    );
    if (actual.join("\n") !== expected.join("\n"))
      report(file, `ranking "${ballots}" gives ${actual.join(", ")}`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(
  `Docs are consistent: ${files.length} files, ${links} links, ${defined.size} rules, ${examples} rankings.`,
);
