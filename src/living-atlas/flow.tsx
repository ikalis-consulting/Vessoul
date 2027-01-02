// Shared canvas parts: gliding nodes, thread edges and the canvas itself.
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Position,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeChange,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/base.css";

export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Counts from one number to another over `ms`, one step per frame. */
export function tween(from: number, to: number, ms: number, step: (v: number) => void) {
  let frame = 0;
  let start: number | undefined;
  const tick = (now: number) => {
    start ??= now;
    const t = Math.min(1, (now - start) / ms);
    step(from + (to - from) * t);
    if (t < 1) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return { stop: () => cancelAnimationFrame(frame) };
}

export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    if (!ref.current) return;
    setW(ref.current.clientWidth);
    const ro = new ResizeObserver(() => ref.current && setW(ref.current.clientWidth));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

type XY = { x: number; y: number };
export const sized = (m: Node["measured"]) => (m ? { measured: m } : {});
/** Nodes slide from where they are to where they belong, in 0.36 s, only when the target changes. */
export function useGlide(target: Node[], width: number) {
  const pos = useRef<Record<string, XY>>({});
  const measured = useRef<Record<string, { width?: number; height?: number }>>({});
  const [, tick] = useState(0);
  const redraw = useCallback(() => tick((t) => t + 1), []);
  const latest = useRef(target);
  latest.current = target;
  const key = target
    .map((n) => `${n.id}:${Math.round(n.position.x)},${Math.round(n.position.y)}`)
    .join("|");
  const run = useRef<{ stop: () => void } | null>(null);
  const settle = useCallback(() => {
    run.current?.stop();
    // Places worked out before the map has a width mean nothing. Keeping them made every map slide in from the left.
    if (!width) return;
    const from = { ...pos.current };
    const goals = latest.current;
    const place = (t: number) => {
      for (const n of goals) {
        const f = from[n.id] ?? n.position;
        pos.current[n.id] = {
          x: f.x + (n.position.x - f.x) * t,
          y: f.y + (n.position.y - f.y) * t,
        };
      }
      redraw();
    };
    const moves = goals.some(
      (n) =>
        from[n.id] &&
        (Math.abs(from[n.id]!.x - n.position.x) > 1 || Math.abs(from[n.id]!.y - n.position.y) > 1),
    );
    if (still() || !moves) return place(1);
    run.current = tween(0, 1, 360, (t) => place(1 - (1 - t) ** 3));
  }, [redraw, width]);
  useLayoutEffect(() => {
    settle();
  }, [key, settle]);
  useEffect(() => () => run.current?.stop(), []);
  const onNodesChange = useCallback(
    (changes: Iterable<NodeChange>) => {
      let hit = false;
      for (const c of changes) {
        if (c.type === "position" && c.position) {
          pos.current[c.id] = c.position;
          hit = true;
        }
        if (c.type === "dimensions" && c.dimensions) {
          measured.current[c.id] = c.dimensions;
          hit = true;
        }
      }
      if (hit) redraw();
    },
    [redraw],
  );
  const nodes = target.map((n) => ({
    ...n,
    position: pos.current[n.id] ?? n.position,
    ...sized(measured.current[n.id]),
  }));
  return { nodes, onNodesChange, settle };
}

/** An invisible point that threads attach to. */
export const Pin = () => (
  <>
    <Handle type="target" position={Position.Top} className="la-pin" isConnectable={false} />
    <Handle type="source" position={Position.Top} className="la-pin" isConnectable={false} />
  </>
);

/** What a drawn part is given. Each kind of part reads its own fields. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Drawn = { data: any };
export type ThreadData = {
  look?: "you" | "plain" | "shared" | "open" | "no" | "morph" | "story";
  on?: boolean;
  dim?: boolean;
  tag?: string | undefined;
  fade?: number;
  flat?: boolean;
  ring?: boolean;
  at?: number;
};
function Thread({ sourceX: x1, sourceY: y1, targetX: x2, targetY: y2, data }: EdgeProps) {
  const d = (data ?? {}) as ThreadData;
  const up = !d.ring || Math.abs(y2 - y1) > Math.abs(x2 - x1) * 0.6;
  const path = d.flat
    ? `M${x1},${y1}L${x2},${y2}`
    : up
      ? `M${x1},${y1}C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2}`
      : `M${x1},${y1}C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`;
  const f = d.at ?? 0.5,
    g = 1 - f,
    ym = (y1 + y2) / 2;
  const mx = g * g * (g + 3 * f) * x1 + f * f * (f + 3 * g) * x2,
    my = g ** 3 * y1 + 3 * g * f * ym + f ** 3 * y2;
  const w = (d.tag?.length ?? 0) * 7.4 + 16;
  return (
    <g
      className={`thread la-${d.look ?? "plain"}${d.on ? " la-on" : ""}${d.dim ? " dim" : ""}`}
      style={{ opacity: d.fade }}
    >
      <path d={path} fill="none" className="line" />
      <path
        d={path}
        fill="none"
        stroke="transparent"
        strokeWidth={22}
        className="react-flow__edge-interaction"
      />
      {d.tag && (
        <g transform={`translate(${mx},${my})`} className="la-tag">
          <rect x={-w / 2} y={-12} width={w} height={24} rx={12} />
          <text textAnchor="middle" y={4.5}>
            {d.tag}
          </text>
        </g>
      )}
    </g>
  );
}
const edgeTypes = { thread: Thread };

export function Canvas({
  nodes,
  edges,
  nodeTypes,
  onNodesChange,
  height,
  label,
  drag = false,
  controls = false,
  children,
  onNodeClick,
  onEdgeClick,
  onNodeDragStop,
  onNodeDrag,
}: {
  nodes: Node[];
  edges: Edge[];
  nodeTypes: Record<string, (p: Drawn) => ReactNode>;
  onNodesChange?: (c: Iterable<NodeChange>) => void;
  height: number;
  label: string;
  drag?: boolean;
  controls?: boolean;
  children?: ReactNode;
  onNodeClick?: (id: string) => void;
  onEdgeClick?: (id: string) => void;
  onNodeDragStop?: (n: Node) => void;
  onNodeDrag?: (n: Node) => void;
}) {
  const types = useMemo(() => nodeTypes, []);
  return (
    <div className="canvas" style={{ height }} role="group" aria-label={label}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={types as NodeTypes}
        edgeTypes={edgeTypes}
        {...(onNodesChange ? { onNodesChange } : {})}
        onNodeClick={(_, n) => onNodeClick?.(n.id)}
        onEdgeClick={(_, e) => onEdgeClick?.(e.id)}
        onNodeDrag={(_, n) => onNodeDrag?.(n)}
        onNodeDragStop={(_, n) => onNodeDragStop?.(n)}
        nodesDraggable={drag}
        nodesConnectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        elementsSelectable={false}
        panOnDrag={controls}
        panOnScroll={false}
        zoomOnScroll={false}
        zoomOnPinch={controls}
        zoomOnDoubleClick={false}
        preventScrolling={false}
        minZoom={0.6}
        maxZoom={2}
        defaultViewport={{ x: 0, y: 0, zoom: 1 }}
        elevateNodesOnSelect={false}
      >
        <Background variant={BackgroundVariant.Dots} gap={22} size={1.6} color="#c9c4b4" />
        {controls && (
          <Controls
            showInteractive={false}
            position="bottom-left"
            orientation="horizontal"
            fitViewOptions={{ padding: 0.02, maxZoom: 1 }}
          />
        )}
        {children}
      </ReactFlow>
    </div>
  );
}
export const edge = (
  id: string,
  source: string,
  target: string,
  data: ThreadData,
  zIndex = 0,
): Edge => ({ id, source, target, type: "thread", data: data as Record<string, unknown>, zIndex });
/** Node with its centre at x, y. */
export const at = (
  id: string,
  type: string,
  x: number,
  y: number,
  width: number,
  height: number,
  data: object = {},
  extra: Partial<Node> = {},
): Node => ({
  id,
  type,
  position: { x: x - width / 2, y: y - height / 2 },
  width,
  height,
  data: data as Record<string, unknown>,
  draggable: false,
  ...extra,
});
