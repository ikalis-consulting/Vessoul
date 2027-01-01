import { unansweredConditions } from "./review";

// One engine-owned review. Drafts stay in memory only and are cleared on hand-over.
export function createDecisionReview({ S, storage, esc, render, say }) {
  let group = "",
    data = null,
    error = "",
    loading = false,
    saving = "",
    drafts = {};
  const clear = () => {
    group = "";
    data = null;
    error = "";
    loading = false;
    saving = "";
    drafts = {};
  };
  const load = async (g, focus = false) => {
    if (loading) return;
    group = g;
    loading = true;
    error = "";
    render();
    try {
      const next = await storage.loadReview(g);
      if (group === g && storage.signedIn()) data = next;
    } catch (e) {
      if (group === g)
        error = e?.message || "Could not load Decision Review. Your answers are safe. Try again.";
    } finally {
      if (group === g) {
        loading = false;
        render(focus ? "decision-review" : "");
        if (focus) document.getElementById("review-heading")?.focus({ preventScroll: true });
      }
    }
  };
  const replies = (c) =>
    c.replies
      .map(
        (r, i) =>
          `<div class="review-reply"><strong>Owner response ${i + 1}</strong><p>${esc(r.text)}</p>${r.revision ? `<p><strong>Proposed revision · human-written draft</strong><br>${esc(r.revision)}</p>${data.organizer && !data.closed && c.current ? `<button class="b" data-a="reviewrevision" data-v="${esc(c.id)}:${i}">Use revision in new-option form</button>` : ""}` : ""}</div>`,
      )
      .join("");
  const condition = (c, i) => {
    const d = drafts[c.id] || {};
    return `<article class="review-condition"><h4>Condition ${i + 1} · ${c.kind === "no" ? "No" : "Yes, with a concern"}${c.current ? "" : " · historical"}</h4><p class="quote">${esc(c.text || "No reason given")}</p>${replies(c)}${c.current && !c.replies.length ? '<p class="note">Awaiting a written owner response.</p>' : ""}${data.organizer && !data.closed && c.current ? `<form data-review-form="${esc(c.id)}"><label for="review-reply-${esc(c.id)}">Written owner response to condition ${i + 1}</label><textarea id="review-reply-${esc(c.id)}" data-review-input="${esc(c.id)}:reply" maxlength="1500" required>${esc(d.reply || "")}</textarea><label for="review-revision-${esc(c.id)}">Proposed revision for condition ${i + 1} (optional draft)</label><textarea id="review-revision-${esc(c.id)}" data-review-input="${esc(c.id)}:revision" maxlength="700">${esc(d.revision || "")}</textarea><p class="soft">Saving this reply does not change an option or anyone’s answer.</p><button class="b p" type="submit" ${saving ? "disabled" : ""}>${saving === c.id ? "Saving owner response…" : c.replies.length ? "Add another owner response" : "Save owner response"}</button></form>` : ""}</article>`;
  };
  const panel = (q) => {
    const g = "room:" + q.id,
      gs = storage.group(g);
    if (
      !storage.signedIn() ||
      !gs.member ||
      !gs.shown.some((k) => storage.round(g, k).full && storage.round(g, k).count >= 3)
    )
      return "";
    if (group && group !== g) clear();
    const header = `<h2 id="review-heading" tabindex="-1">Decision Review</h2><p>The organizer is the decision owner. A “No” calls for review, not a veto. The owner answers every current condition in writing before closing.</p><p class="soft">Conditions have no names. In small groups, the wording may still identify someone.</p>`;
    if (!data)
      return `<section class="box decision-review" id="decision-review">${header}<p class="review-status" role="status">${esc(error || (loading ? "Loading Decision Review. Your answers are safe." : "Open the review to read recorded versions and written responses."))}</p><button class="b" data-a="reviewopen" ${loading ? "disabled" : ""}>${error ? "Try Decision Review again" : "Open Decision Review"}</button></section>`;
    const current = data.rounds.filter((r) => r.current),
      conditions = current.flatMap((r) => r.conditions.filter((c) => c.current));
    let ci = 0;
    return `<section class="box decision-review" id="decision-review">${header}<p class="review-status" role="status">${esc(error || (loading ? "Updating Decision Review…" : saving ? "Saving your response…" : data.closed ? "This question is closed. Closure does not mean everyone accepts it." : `${unansweredConditions(data)} current conditions await a written owner response.`))}</p><button class="b" data-a="reviewopen" ${loading || saving ? "disabled" : ""}>Refresh Decision Review</button><h3>Current conditions</h3>${conditions.length ? conditions.map((c) => condition(c, ci++)).join("") : "<p>No current conditions have been recorded. People who have not answered are not counted as accepting.</p>"}<h3>Chronological round history</h3><ol class="review-history">${data.rounds
      .map((r, index) => {
        const prev = data.rounds[index - 1],
          old = new Map((prev?.options || []).map((o) => [o.id, o])),
          names = new Map(r.options.map((o) => [o.id, o.label]));
        const added = prev ? r.options.filter((o) => !old.has(o.id)) : [],
          removed = prev ? prev.options.filter((o) => !names.has(o.id)) : [],
          changed = prev
            ? r.options.filter(
                (o) =>
                  old.has(o.id) &&
                  (old.get(o.id).label !== o.label || old.get(o.id).detail !== o.detail),
              )
            : [];
        return `<li><h4>Recorded version ${index + 1}${r.current ? " · current" : " · earlier"}</h4><p class="soft">Recorded ${esc(r.at.slice(0, 10))}. ${r.wordingAtReveal ? "Wording recorded at reveal." : "Earlier wording was not recorded. These words were recorded when the review opened."}</p>${prev ? `<p>Added: ${esc(added.map((o) => o.label).join("; ") || "none")}. Removed: ${esc(removed.map((o) => o.label).join("; ") || "none")}. Changed wording: ${esc(changed.map((o) => o.label).join("; ") || "none")}.</p>` : ""}<details><summary>Recorded option wording</summary><ul>${r.options.map((o) => `<li><strong>${esc(o.label)}</strong>${o.detail ? `<p>${esc(o.detail)}</p>` : ""}</li>`).join("")}</ul></details><p><strong>Group order · preference, not acceptance</strong></p><ol>${r.order.map((o) => `<li>${o.place}. ${esc(names.get(o.id) || "Earlier option")}</li>`).join("")}</ol><p><strong>Acceptance for this exact version</strong></p><p>${r.counts.yes} yes · ${r.counts.but} yes with a concern · ${r.counts.no} no · ${r.counts.unanswered} not answered, out of ${r.counts.total} rankings at recording.</p>${r.conditions
          .filter((c) => !c.current)
          .map((c) => condition(c, ci++))
          .join("")}</li>`;
      })
      .join(
        "",
      )}</ol>${data.unrecorded.map((r) => `<p>Earlier round (${esc(r.round.split("|").length)} options): ${r.count} ranked. Earlier wording was not recorded.</p>`).join("")}</section>`;
  };
  const submit = async (form) => {
    const id = form.dataset.reviewForm,
      g = group,
      d = drafts[id] || {},
      reply = (d.reply || "").trim();
    if (saving || !reply) return;
    if (!data?.organizer) return say("Only an organizer can write an owner response.");
    saving = id;
    error = "";
    render();
    try {
      await storage.ownerResponse(g, id, reply, d.revision || "");
      delete drafts[id];
      saving = "";
      await load(g);
      say("Owner response saved. The participant’s answer was not changed.");
    } catch (e) {
      error = e?.message || "Could not save. Your draft is safe. Try again.";
      saving = "";
      render();
    }
  };
  return {
    panel,
    clear,
    submit,
    input(el) {
      const key = el.dataset.reviewInput;
      if (!key) return false;
      const i = key.lastIndexOf(":");
      (drafts[key.slice(0, i)] ??= {})[key.slice(i + 1)] = el.value;
      return true;
    },
    refresh() {
      if (data && !loading && !saving && group === "room:" + S().q) void load(group);
    },
    actions: {
      reviewopen() {
        void load("room:" + S().q, true);
      },
      reviewrevision(v) {
        const i = v.lastIndexOf(":"),
          c = data?.rounds.flatMap((r) => r.conditions).find((c) => c.id === v.slice(0, i)),
          text = c?.replies[Number(v.slice(i + 1))]?.revision;
        if (!text || !data.organizer || data.closed) return;
        S().mixName = text.slice(0, 80);
        S().mix = [];
        render("mix");
        document.getElementById("mixn")?.focus();
        say(
          text.length > 80
            ? "Draft name shortened to 80 characters. Review it before adding an option."
            : "Draft copied to the new-option form. Review it, then choose Add it and rank again.",
        );
      },
    },
  };
}
