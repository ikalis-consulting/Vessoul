import {
  Handle,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/base.css";
import ELK from "elkjs/lib/elk.bundled.js";
import { useEffect, useMemo, useState } from "react";
import { KINDS, type Graph, type GraphNode } from "./graph";

// The drawn version of the disagreement map. It loads only when someone opens it, because the layout engine is large.
// The list beside it holds everything here, for phones, keyboards and screen readers.

// Short boxes for names and taller ones for whole sentences, so the text stays readable when everything is in view.
const sizeOf = (n: GraphNode) => ({ width: 196, height: n.title.length > 42 ? 90 : 68 });
type Box = Node<GraphNode & { on: boolean; near: boolean | null }, "box">;

const BoxNode = ({ data }: NodeProps<Box>) => (
  <button
    type="button"
    className={`ng-node k-${data.kind}${data.near === null ? "" : data.near ? " near" : " off"}`}
    aria-pressed={data.on}
  >
    <Handle type="target" position={Position.Left} isConnectable={false} />
    <small>{KINDS[data.kind]}</small>
    <b>{data.title}</b>
    <Handle type="source" position={Position.Right} isConnectable={false} />
  </button>
);
const nodeTypes = { box: BoxNode };

type Spots = Record<string, { x: number; y: number }>;
async function arrange({ nodes, edges }: Graph): Promise<Spots> {
  const laid = await new ELK().layout({
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": "RIGHT",
      "elk.spacing.nodeNode": "12",
      "elk.layered.spacing.nodeNodeBetweenLayers": "64",
    },
    children: nodes.map((n) => ({ id: n.id, ...sizeOf(n) })),
    edges: edges
      .filter((e) => !e.quiet)
      .map((e) => ({ id: e.id, sources: [e.from], targets: [e.to] })),
  });
  return Object.fromEntries((laid.children ?? []).map((c) => [c.id, { x: c.x ?? 0, y: c.y ?? 0 }]));
}

function Flow({ graph, picked, onPick }: Props) {
  const [spots, setSpots] = useState<Spots | null>(null);
  const [failed, setFailed] = useState(false);
  const flow = useReactFlow();
  useEffect(() => {
    let gone = false;
    arrange(graph).then(
      (s) => !gone && setSpots(s),
      () => !gone && setFailed(true),
    );
    return () => {
      gone = true;
    };
  }, [graph]);

  const near = useMemo(() => {
    if (!picked) return null;
    const ids = new Set([picked]);
    for (const e of graph.edges) {
      if (e.from === picked) ids.add(e.to);
      if (e.to === picked) ids.add(e.from);
    }
    return ids;
  }, [graph, picked]);

  if (failed)
    return <p className="note">The map could not be drawn. The list has everything in it.</p>;
  if (!spots) return <p className="ng-wait">Drawing the map…</p>;
  const nodes: Box[] = graph.nodes.map((n) => ({
    id: n.id,
    type: "box",
    position: spots[n.id] ?? { x: 0, y: 0 },
    ...sizeOf(n),
    data: { ...n, on: n.id === picked, near: near && near.has(n.id) },
  }));
  const edges: Edge[] = graph.edges
    .filter((e) => !e.quiet || e.from === picked || e.to === picked)
    .map((e) => {
      const on = e.from === picked || e.to === picked;
      return {
        id: e.id,
        source: e.from,
        target: e.to,
        className: on ? "on" : picked ? "off" : "",
        focusable: false,
      };
    });
  return (
    <>
      <div className="ng-zoom">
        <button type="button" className="b" aria-label="Zoom in" onClick={() => void flow.zoomIn()}>
          +
        </button>
        <button
          type="button"
          className="b"
          aria-label="Zoom out"
          onClick={() => void flow.zoomOut()}
        >
          −
        </button>
        <button
          type="button"
          className="b"
          onClick={() => {
            onPick(null);
            void flow.fitView({ padding: "14px" });
          }}
        >
          Show all
        </button>
      </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        // Each box holds a real button, so the same press works by mouse, touch and keyboard.
        onNodeClick={(_, n) => onPick(n.id)}
        nodesFocusable={false}
        elementsSelectable={false}
        onPaneClick={() => onPick(null)}
        nodesDraggable={false}
        nodesConnectable={false}
        // The wheel keeps scrolling the page. Zoom with the buttons or by pinching.
        zoomOnScroll={false}
        preventScrolling={false}
        minZoom={0.3}
        maxZoom={1.6}
        fitView
        fitViewOptions={{ padding: "14px" }}
        style={{ background: "none" }}
      />
    </>
  );
}

type Props = { graph: Graph; picked: string | null; onPick: (id: string | null) => void };
export default function MapCanvas(props: Props) {
  return (
    <div className="ng-map" role="group" aria-label="Map of plans, people, concerns and needs">
      <ReactFlowProvider>
        <Flow {...props} />
      </ReactFlowProvider>
    </div>
  );
}
