import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { buildView, type RawAtlas, type RawRow } from "@/atlas/view";
import { buildDecisionReview, reviewNeedsVerification } from "@/atlas/review";
import { Q } from "@/atlas/catalog.js";
import { recordSchemas } from "@/atlas/records";
import { inviteOnly } from "@/atlas/ownership";
import { groupState, standing, rankedIn, type Viewer } from "./atlas.server";
import type { Json } from "@/integrations/supabase/types";

async function pages<T>(
  read: (a: number, b: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
): Promise<T[]> {
  const out: T[] = [];
  for (let a = 0; ;) {
    const r = await read(a, a + 199);
    if (r.error || !r.data)
      throw new Error("Could not load Decision Review. Your answers are safe. Try again.");
    if (!r.data.length) return out;
    out.push(...r.data);
    a += r.data.length;
  }
}
export async function reviewContext(who: Viewer, group: string, ownerOnly = false) {
  const role =
    who.kind === "account"
      ? await standing(who.id, group)
      : { organizer: false, invited: who.group === group };
  if (ownerOnly && !role.organizer) throw new Error("Only an organizer of this group can do this.");
  if (!role.organizer && !role.invited && (inviteOnly(group) || !(await rankedIn(who.id, group))))
    throw new Error("Only people taking part in this group can read Decision Review.");
  const basis = await supabaseAdmin.rpc("atlas_review_basis", { p_group: group });
  if (basis.error || !basis.data)
    throw new Error("Could not verify the current review. Try again.");
  const qid = group.slice(5);
  const [responses, options, question, state] = await Promise.all([
    pages<RawRow>((a, b) =>
      supabaseAdmin
        .from("atlas_responses")
        .select("id,data,owner_id,is_test")
        .eq("data->>q", qid)
        .order("id")
        .range(a, b),
    ),
    pages<RawRow>((a, b) =>
      supabaseAdmin
        .from("atlas_options")
        .select("id,data,owner_id")
        .eq("data->>q", qid)
        .order("id")
        .range(a, b),
    ),
    qid.startsWith("u-")
      ? supabaseAdmin
          .from("atlas_questions")
          .select("id,data,owner_id")
          .eq("id", qid.slice(2))
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    groupState(group),
  ]);
  if (question.error) throw new Error("Could not read this question.");
  const raw: RawAtlas = {
    responses,
    options,
    questions: question.data ? [question.data] : [],
    ranks: [],
    lists: [],
  };
  const view = buildView(
    raw,
    [{ id: group, shown: state.shown, closed_at: state.closed ? "closed" : null }],
    who.id,
    new Set(role.organizer ? [group] : []),
    role.invited ? group : null,
  );
  const base =
    Q[qid]?.o.map((o) => ({ id: o.id, label: o.l, detail: `Helps: ${o.h}. Costs: ${o.c}.` })) ??
    (() => {
      const p = recordSchemas.questions.safeParse(question.data?.data);
      return p.success
        ? p.data.o.map((label, i) => ({ id: "abc"[i] ?? "", label, detail: "" }))
        : [];
    })();
  const words = [
    ...base,
    ...options.flatMap((o) => {
      const p = recordSchemas.options.safeParse(o.data);
      return p.success ? [{ id: o.id, label: p.data.l, detail: p.data.d ?? "" }] : [];
    }),
  ];
  return { view, words, basis: basis.data, group, state, role };
}
export async function syncDecisionReview(
  ctx: Awaited<ReturnType<typeof reviewContext>>,
  atReveal = false,
) {
  const round = ctx.words
      .map((o) => o.id)
      .sort()
      .join("|"),
    s = ctx.view.groups[ctx.group]?.rounds[round];
  if (
    !reviewNeedsVerification(ctx.state.shown.includes(round), s?.count ?? 0) ||
    !s?.order ||
    !s.full
  )
    return;
  const r = await supabaseAdmin.rpc("atlas_review_register", {
    p_group: ctx.group,
    p_round: round,
    p_result: s.order.map((o) => o.id).join(">"),
    p_basis: ctx.basis,
    p_options: ctx.words as unknown as Json,
    p_order: s.order as unknown as Json,
    p_count: s.count,
    p_at_reveal: atReveal,
  });
  if (r.error) throw new Error(r.error.message || "Could not record the review. Try again.");
}
export async function readDecisionReview(who: Viewer, group: string) {
  const ctx = await reviewContext(who, group);
  await syncDecisionReview(ctx);
  const snapshots = await pages((a, b) =>
    supabaseAdmin
      .from("atlas_review_snapshots")
      .select(
        "id,group_id,round_key,result_key,options,group_order,rankings_count,wording_recorded_at_reveal,current,recorded_at",
      )
      .eq("group_id", group)
      .order("recorded_at")
      .order("id")
      .range(a, b),
  );
  const ids = snapshots
    .filter(
      (s) =>
        ctx.view.groups[group]?.shown.includes(s.round_key) &&
        ctx.view.groups[group]?.rounds[s.round_key]?.full,
    )
    .map((s) => s.id);
  const answers = ids.length
    ? await pages((a, b) =>
        supabaseAdmin
          .from("atlas_review_answers")
          .select("id,snapshot_id,answer_kind,condition_text,current")
          .in("snapshot_id", ids)
          .order("recorded_at")
          .order("id")
          .range(a, b),
      )
    : [];
  const replies = answers.length
    ? await pages((a, b) =>
        supabaseAdmin
          .from("atlas_review_owner_responses")
          .select("review_answer_id,reply,proposed_revision,recorded_at")
          .in(
            "review_answer_id",
            answers.map((a) => a.id),
          )
          .order("recorded_at")
          .order("id")
          .range(a, b),
      )
    : [];
  return buildDecisionReview(ctx.view.groups[group], snapshots, answers, replies);
}
