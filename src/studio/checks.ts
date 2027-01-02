// What a decision needs before it can open. One list of checks, used by every step and by the final review.
import { z } from "zod";
import type { Revision } from "./source";
import type { Decision } from "./types";

export type Problems = Record<string, string>;
const need = (message: string) => z.string().trim().min(1, message);

const isWebLink = (value: string) => {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};
/** Saved links are checked again before they are drawn, so a link can only ever open a web page. */
export const safeLink = (url: string) => (isWebLink(url.trim()) ? url.trim() : undefined);

const Context = z.object({
  title: need("Give the decision a title."),
  organization: need("Name the organization or group."),
  owner: need("Name who has the final say."),
  question: need("Write the question people will answer."),
  authority: need("Say what happens with the result."),
  documents: z.array(
    z.object({
      title: need("Name this document."),
      url: z.string().refine(isWebLink, "Use a full web address, starting with https://"),
    }),
  ),
});
const Alternatives = z.object({
  alternatives: z
    .array(
      z.object({
        name: need("Name this alternative."),
        does: need("Say what would happen."),
        helps: need("Say who it helps."),
        costs: need("Say what it costs, or who gives something up."),
      }),
    )
    .superRefine((all, ctx) => {
      const names = all.map((a) => a.name.trim().toLowerCase());
      names.forEach((name, i) => {
        if (name && names.indexOf(name) !== i)
          ctx.addIssue({
            code: "custom",
            path: [i, "name"],
            message: "Two alternatives have the same name.",
          });
      });
    }),
});
const Participation = z.object({
  expected: z
    .number({ error: "Say how many people you expect to hear from." })
    .int("Use a whole number.")
    .min(3, "Results need at least 3 people."),
});

const problemsIn = (schema: z.ZodType, d: Decision): Problems => {
  const result = schema.safeParse(d);
  const out: Problems = {};
  for (const issue of result.error?.issues ?? []) out[issue.path.join(".")] ??= issue.message;
  return out;
};
/** Problems in steps 1, 2 and 3, by field. */
export const stepProblems = (d: Decision): [Problems, Problems, Problems] => [
  problemsIn(Context, d),
  problemsIn(Alternatives, d),
  problemsIn(Participation, d),
];

const Words = Alternatives.shape.alternatives.element;
/** What a revised alternative needs before people can rank it. The same four answers as every other one (CON-01). */
export function revisionProblems(d: Decision, made: Revision, out: string): Problems {
  const found: Problems = {};
  if (!made.from.length) found["from"] = "Keep at least one part of an alternative.";
  for (const issue of Words.safeParse(made).error?.issues ?? [])
    found[issue.path.join(".")] ??= issue.message;
  const name = made.name.trim().toLowerCase();
  if (name && d.alternatives.some((a) => a.name.trim().toLowerCase() === name))
    found["name"] = "Another alternative already has this name.";
  if (!out) found["out"] = "Choose which alternative it replaces.";
  return found;
}
