import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ANSWERS, type Tally } from "@/experiment/measure";
import { share, type Acceptance } from "./analytics";

// Recharts draws the bars. Each chart has its numbers in a table too, so nothing depends on color or a mouse (A11Y-04).

export type Part = { key: string; label: string; color: string; ink: string };
export type Line = { name: string; of: number; counts: Record<string, number> };

export const PLACES: Part[] = ["First", "Second", "Third"].map((label, i) => ({
  key: `p${i + 1}`,
  label,
  color: `var(--pl${i + 1})`,
  ink: `var(--pl${i + 1}-t)`,
}));
export const SAID: Part[] = [...ANSWERS, ["none", "No answer"] as const].map(([key, label]) => ({
  key,
  label,
  color: `var(--an-${key})`,
  ink: `var(--an-${key}-t)`,
}));
export const placeLines = (rows: Tally[], name: (id: string) => string): Line[] =>
  rows.map((t) => ({
    name: name(t.id),
    of: t.places.flat().length,
    counts: Object.fromEntries(t.places.map((p, i) => [`p${i + 1}`, p.length])),
  }));
export const saidLines = (rows: Acceptance[], name: (id: string) => string): Line[] =>
  rows.map((r) => ({ name: name(r.option), of: r.of, counts: { ...r.counts, none: r.none } }));

export function Key({ parts }: { parts: Part[] }) {
  return (
    <p className="st-key">
      {parts.map((p) => (
        <span key={p.key}>
          <i style={{ background: p.color }} aria-hidden="true" />
          {p.label}
        </span>
      ))}
    </p>
  );
}

export function CountTable(props: { caption: string; head: string; parts: Part[]; lines: Line[] }) {
  return (
    <div className="st-scroll" tabIndex={0} role="region" aria-label={props.caption}>
      <table className="st-table">
        <caption className="sronly">{props.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{props.head}</th>
            {props.parts.map((p) => (
              <th scope="col" key={p.key}>
                {p.label}
              </th>
            ))}
            <th scope="col">People</th>
          </tr>
        </thead>
        <tbody>
          {props.lines.map((l) => (
            <tr key={l.name}>
              <th scope="row">{l.name}</th>
              {props.parts.map((p) => (
                <td key={p.key}>{l.counts[p.key] ?? 0}</td>
              ))}
              <td>{l.of}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type LabelProps = Partial<
  Record<"x" | "y" | "width" | "height" | "value", number | string | undefined>
>;
/** The count sits inside its part when there is room for it. The table always has it. */
const inside = (ink: string) =>
  function Count(props: LabelProps) {
    const { x, y, width, height } = {
      x: Number(props.x ?? 0),
      y: Number(props.y ?? 0),
      width: Number(props.width ?? 0),
      height: Number(props.height ?? 0),
    };
    const value = props.value ?? 0;
    if (width < 12 + String(value).length * 9) return <g />;
    return (
      <text
        x={x + width / 2}
        y={y + height / 2}
        dy="0.36em"
        textAnchor="middle"
        fontSize={15}
        fontWeight={600}
        style={{ fill: ink }}
      >
        {value}
      </text>
    );
  };

/** One bar for each option, split into counts of people. Every bar is the same number of people long. */
export function SplitBars(props: { title: string; head: string; parts: Part[]; lines: Line[] }) {
  const { title, parts, lines } = props;
  const data = lines.map((l) => ({ name: l.name, of: l.of, ...l.counts }));
  const most = Math.max(1, ...lines.map((l) => l.of));
  return (
    <figure className="st-fig">
      <Key parts={parts} />
      <div aria-hidden="true">
        <ResponsiveContainer width="100%" height={lines.length * 62 + 12}>
          <BarChart layout="vertical" data={data} margin={{ top: 6, right: 4, bottom: 6, left: 0 }}>
            <XAxis type="number" hide domain={[0, most]} />
            <YAxis
              type="category"
              dataKey="name"
              width={128}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 15, style: { fill: "var(--ink)" } }}
            />
            <Tooltip
              cursor={false}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <div className="st-tip">
                    <div>{label}</div>
                    {payload.map((p) => (
                      <div key={String(p.dataKey)}>
                        {p.name}: {share(Number(p.value), Number(p.payload.of))}
                      </div>
                    ))}
                  </div>
                ) : null
              }
            />
            {parts.map((p) => (
              <Bar
                key={p.key}
                dataKey={p.key}
                name={p.label}
                stackId="all"
                barSize={34}
                style={{ fill: p.color }}
                stroke="var(--card)"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {/* Without its own dataKey, Recharts would print the running total of the stack. */}
                <LabelList dataKey={p.key} content={inside(p.ink)} />
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details>
        <summary>See the numbers in a table</summary>
        <CountTable caption={title} head={props.head} parts={parts} lines={lines} />
      </details>
    </figure>
  );
}

const shortDay = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export function DayBars({ days }: { days: { day: string; finished: number }[] }) {
  return (
    <figure className="st-fig">
      <div aria-hidden="true">
        <ResponsiveContainer width="100%" height={190}>
          <BarChart data={days} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} style={{ stroke: "var(--line)" }} />
            <XAxis
              dataKey="day"
              tickFormatter={shortDay}
              tickLine={false}
              axisLine={{ style: { stroke: "var(--ctl)" } }}
              tick={{ fontSize: 14, style: { fill: "var(--soft)" } }}
              minTickGap={16}
            />
            <YAxis
              allowDecimals={false}
              width={34}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 14, style: { fill: "var(--soft)" } }}
            />
            <Tooltip
              cursor={false}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <div className="st-tip">
                    {shortDay(String(label))}: {payload[0]!.value} finished
                  </div>
                ) : null
              }
            />
            <Bar
              dataKey="finished"
              maxBarSize={34}
              radius={[4, 4, 0, 0]}
              style={{ fill: "var(--pl2)" }}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details>
        <summary>See the numbers in a table</summary>
        <table className="st-table">
          <caption className="sronly">People who finished, by day</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Finished</th>
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.day}>
                <th scope="row">{shortDay(d.day)}</th>
                <td>{d.finished}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
