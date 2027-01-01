import { renderToStaticMarkup } from "react-dom/server";
import { DecisionReviewView } from "@/components/DecisionReviewView";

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
    return renderToStaticMarkup(DecisionReviewView({ question: q.q, data, error, loading, saving, drafts }));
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
      reviewlive() {
        const target = document.getElementById("live");
        if (!target) return;
        target.scrollIntoView({ block: "start" });
        const heading = target.querySelector("h2");
        if (heading) {
          heading.setAttribute("tabindex", "-1");
          heading.focus({ preventScroll: true });
        }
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
