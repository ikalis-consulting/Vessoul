import { Component, lazy, Suspense, useMemo, useState, type ReactNode } from "react";
import { KINDS, linksOf, type Graph, type Kind } from "@/experiment/graph";
import { connections } from "./connections";
import type { Answers, Decision } from "./types";

const MapCanvas = lazy(() => import("@/experiment/MapCanvas"));
/** If the map can't be loaded, the list still has everything. */
class MapGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  override render() {
    return this.state.failed ? (
      <p className="st-quiet">The map could not be loaded. The list has everything in it.</p>
    ) : (
      this.props.children
    );
  }
}

/** The list comes first because it works everywhere. The drawing loads only when someone asks, since its layout engine is large. */
export function DecisionMap({ d, a }: { d: Decision; a: Answers }) {
  const graph = useMemo(() => connections(d, a), [d, a]);
  const [view, setView] = useState<"list" | "map">("list");
  const [picked, setPicked] = useState<string | null>(null);
  const node = graph.nodes.find((n) => n.id === picked);
  const pick = (id: string) => {
    setPicked(id);
    if (view === "list")
      requestAnimationFrame(() => document.getElementById(`node-${id}`)?.focus());
  };
  return (
    <>
      <div className="st-tabs" role="group" aria-label="Show connections as">
        {(["list", "map"] as const).map((v) => (
          <button
            key={v}
            type="button"
            className="chip"
            aria-pressed={view === v}
            onClick={() => setView(v)}
          >
            {v === "map" ? "Map" : "List"}
          </button>
        ))}
      </div>
      {view === "map" ? (
        <div className="ng-mapwrap">
          <MapGuard>
            <Suspense fallback={<p className="ng-map ng-wait">Loading the map…</p>}>
              <MapCanvas graph={graph} picked={picked} onPick={setPicked} />
            </Suspense>
          </MapGuard>
          <section className="st-card" aria-live="polite">
            {node ? (
              <>
                <p className="st-sub">{KINDS[node.kind]}</p>
                <h3>{node.title}</h3>
                <Details graph={graph} id={node.id} onPick={pick} />
              </>
            ) : (
              <>
                <h3>Choose a box</h3>
                <p>It shows what the box connects to, and why.</p>
              </>
            )}
          </section>
        </div>
      ) : (
        <div className="st-links">
          {(Object.keys(KINDS) as Kind[]).map((kind) => {
            const nodes = graph.nodes.filter((n) => n.kind === kind);
            if (!nodes.length) return null;
            return (
              <section key={kind} className={`k-${kind}`} aria-labelledby={`kind-${kind}`}>
                <h3 id={`kind-${kind}`}>
                  {KINDS[kind]} <span className="st-sub">({nodes.length})</span>
                </h3>
                {nodes.map((n) => (
                  <div key={n.id}>
                    <button
                      type="button"
                      id={`node-${n.id}`}
                      aria-expanded={picked === n.id}
                      onClick={() => setPicked(picked === n.id ? null : n.id)}
                    >
                      {n.title}
                    </button>
                    {picked === n.id && <Details graph={graph} id={n.id} onPick={pick} />}
                  </div>
                ))}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}

function Details(props: { graph: Graph; id: string; onPick: (id: string) => void }) {
  const { graph, id, onPick } = props;
  return (
    <div className="st-why">
      {graph.nodes
        .find((n) => n.id === id)!
        .text.map((t) => (
          <p key={t}>{t}</p>
        ))}
      <dl>
        {linksOf(graph, id).map(([says, list]) => (
          <div key={says}>
            <dt>{says}</dt>
            <dd>
              {list.map((n) => (
                <button key={n.id} type="button" className="lnk" onClick={() => onPick(n.id)}>
                  {n.title}
                </button>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
