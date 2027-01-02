// Flat drawings: the pier that fills up as ideas are added, and the three question vignettes.
import { PIECES, type PieceId } from "./data";
import { SKY } from "./scene";
import type { Hour } from "./story";
const INK = "#171717",
  ORANGE = "#FF6238",
  SAGE = "#78AE91",
  COBALT = "#526DFF",
  LAV = "#A78BFA",
  AMBER = "#F4C95D",
  IVORY = "#F7F5EF";
const deep = "#3c53d6",
  leaf = "#4d8468",
  wood = "#d9c9a5",
  shade = "#b9a67d";
const U = 52,
  X0 = 26,
  DECK = 142;

const Win = ({
  x,
  y,
  c = AMBER,
  w = 7,
  h = 9,
}: {
  x: number;
  y: number;
  c?: string;
  w?: number;
  h?: number;
}) => <rect x={x} y={y} width={w} height={h} fill={c} />;
const House = ({ x, h, c, d }: { x: number; h: number; c: string; d: string }) => (
  <g transform={`translate(${x},${DECK})`}>
    <path d={`M0,0V${-h}L17,${-h - 17}L34,${-h}V0Z`} fill={c} />
    <path d={`M17,0V${-h - 17}L34,${-h}V0Z`} fill={d} />
    {[...Array(Math.floor((h - 18) / 17))].map((_, i) => (
      <g key={i}>
        <Win x={6} y={-h + 5 + i * 17} />
        <Win x={21} y={-h + 5 + i * 17} c={IVORY} />
      </g>
    ))}
    <rect x={12} y={-15} width={10} height={15} fill={INK} />
  </g>
);
const Tree = ({ x, y = DECK, s = 1 }: { x: number; y?: number; s?: number }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-1.5} y={-16} width={3} height={16} fill={INK} />
    <circle cy={-24} r={13} fill={SAGE} />
    <path d="M0,-37A13,13 0 0 1 0,-11Z" fill={leaf} />
  </g>
);
const Walker = ({ x, c }: { x: number; c: string }) => (
  <g transform={`translate(${x},${DECK})`}>
    <path d="M-3,0L0,-9L3,0" stroke={INK} strokeWidth={2.4} fill="none" />
    <rect x={-4} y={-20} width={8} height={12} rx={3} fill={c} />
    <circle cy={-24} r={3.8} fill={INK} />
  </g>
);

function Piece({ id, x, locals }: { id: PieceId; x: number; locals: boolean }) {
  const w = PIECES[id].plots * U;
  switch (id) {
    case "homes":
      return (
        <g>
          <House x={x + 2} h={66} c={ORANGE} d="#d94a24" />
          <House x={x + 35} h={50} c={LAV} d="#7f62d6" />
          <House x={x + 68} h={78} c={AMBER} d="#d9a93a" />
          {locals && (
            <g transform={`translate(${x + 52},${DECK - 86})`}>
              <path d="M0,14V0" stroke={INK} strokeWidth={2} />
              <path d="M0,-14H26L20,-7L26,0H0Z" fill={INK} />
              <circle cx={8} cy={-7} r={3} fill="none" stroke={IVORY} strokeWidth={1.8} />
              <path d="M11,-7H18V-4" stroke={IVORY} strokeWidth={1.8} fill="none" />
            </g>
          )}
        </g>
      );
    case "parking":
      return (
        <g>
          <rect x={x + 2} y={DECK - 3} width={w - 4} height={3} fill={INK} />
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${x + 8 + i * 44},${DECK - 3})`}>
              <path
                d="M0,-4V-12H7L13,-21H27L32,-12H37V-4Z"
                fill={i ? IVORY : COBALT}
                stroke={INK}
                strokeWidth={1.5}
              />
              <circle cx={9} cy={-4} r={4.5} fill={INK} />
              <circle cx={28} cy={-4} r={4.5} fill={INK} />
            </g>
          ))}
          <path d={`M${x + 97},${DECK}V${DECK - 40}`} stroke={INK} strokeWidth={2} />
          <rect x={x + 88} y={DECK - 54} width={16} height={16} rx={3} fill={deep} />
          <text
            x={x + 96}
            y={DECK - 41.5}
            fontSize={12}
            fontWeight={700}
            textAnchor="middle"
            fill="#fff"
            fontFamily="Space Grotesk, sans-serif"
          >
            P
          </text>
        </g>
      );
    case "path":
      return (
        <g>
          <path
            d={`M${x + 2},${DECK - 12}H${x + U - 2}M${x + 6},${DECK}V${DECK - 14}M${x + 26},${DECK}V${DECK - 14}M${x + 46},${DECK}V${DECK - 14}`}
            stroke={INK}
            strokeWidth={2}
            fill="none"
          />
          <path
            d={`M${x + 42},${DECK}V${DECK - 48}q0,-8 -9,-8`}
            stroke={INK}
            strokeWidth={2.4}
            fill="none"
          />
          <circle cx={x + 32} cy={DECK - 54} r={5} fill={AMBER} />
          <Walker x={x + 17} c={ORANGE} />
        </g>
      );
    case "garden":
      return (
        <g>
          <Tree x={x + 14} />
          <Tree x={x + 38} s={0.75} />
          <rect x={x + 4} y={DECK - 8} width={U - 8} height={8} fill={shade} />
          {[10, 20, 30, 40].map((d) => (
            <circle key={d} cx={x + d + 2} cy={DECK - 11} r={4} fill={d % 20 ? leaf : ORANGE} />
          ))}
        </g>
      );
    case "marsh":
      return (
        <g>
          <path d={`M${x},${DECK + 1}q12,-20 26,-13q14,-12 26,13Z`} fill={leaf} />
          {[8, 16, 25, 34, 43].map((d, i) => (
            <g key={d}>
              <path
                d={`M${x + d},${DECK - 5}q${i % 2 ? 4 : -4},-16 ${i % 2 ? 1 : -1},-${28 + (i % 3) * 6}`}
                stroke={SAGE}
                strokeWidth={3}
                fill="none"
              />
              <rect
                x={x + d - 2.5}
                y={DECK - 38 - (i % 3) * 6}
                width={4}
                height={10}
                rx={2}
                fill={INK}
              />
            </g>
          ))}
        </g>
      );
    case "shops":
      return (
        <g>
          <rect
            x={x + 4}
            y={DECK - 36}
            width={U - 8}
            height={36}
            fill={IVORY}
            stroke={INK}
            strokeWidth={1.5}
          />
          <rect x={x + 9} y={DECK - 20} width={18} height={12} fill={COBALT} />
          <rect x={x + 32} y={DECK - 22} width={11} height={22} fill={INK} />
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={`M${x + 1 + i * 10},${DECK - 38}h10v10a5,5 0 0 1 -10,0Z`}
              fill={i % 2 ? "#fff" : ORANGE}
            />
          ))}
          <rect x={x + 1} y={DECK - 44} width={50} height={7} fill={INK} />
        </g>
      );
    case "dock":
      return (
        <g>
          <path
            d={`M${x + 12},${DECK}V${DECK - 58}L${x + 46},${DECK - 46}`}
            stroke={INK}
            strokeWidth={3.5}
            fill="none"
          />
          <path d={`M${x + 45},${DECK - 46}V${DECK - 26}`} stroke={INK} strokeWidth={1.5} />
          <rect x={x + 37} y={DECK - 27} width={15} height={11} fill={ORANGE} />
          <rect x={x + 20} y={DECK - 11} width={14} height={11} fill={shade} />
          <g transform={`translate(${x + 2},${DECK + 30})`}>
            <path d="M0,0H48L41,14H7Z" fill={IVORY} />
            <path d="M24,0H48L41,14H24Z" fill="#dcd6c6" />
            <rect x={13} y={-13} width={15} height={13} fill={ORANGE} />
            <path d="M34,0V-22" stroke={IVORY} strokeWidth={2} />
          </g>
        </g>
      );
    case "hotel":
      return (
        <g>
          <rect x={x + 12} y={DECK - 104} width={78} height={104} fill={COBALT} />
          <rect x={x + 52} y={DECK - 104} width={38} height={104} fill={deep} />
          {[0, 1, 2, 3, 4].map((r) =>
            [0, 1, 2, 3, 4].map((c) => (
              <Win
                key={r + "-" + c}
                x={x + 19 + c * 14}
                y={DECK - 96 + r * 16}
                c={(r + c) % 3 ? IVORY : AMBER}
              />
            )),
          )}
          <rect x={x + 42} y={DECK - 14} width={18} height={14} fill={INK} />
        </g>
      );
    default:
      return null;
  }
}
const ORDER: PieceId[] = ["marsh", "garden", "homes", "parking", "hotel", "shops", "path", "dock"];
export function Pier({ pieces, title, hour }: { pieces: PieceId[]; title?: string; hour?: Hour }) {
  const k = hour ? SKY[hour] : SKY.noon;
  let x = X0;
  const placed = ORDER.filter((p) => pieces.includes(p)).map((id) => {
    const o = { id, x };
    x += PIECES[id].plots * U;
    return o;
  });
  const end = X0 + 6 * U + 6;
  return (
    <svg
      viewBox="0 0 400 200"
      className="pier"
      preserveAspectRatio="xMidYMax slice"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <rect width={400} height={200} fill={k.sky} />
      <circle cx={330} cy={hour === "morning" ? 70 : 42} r={20} fill={k.orb} />
      <path d="M0,150V112q40,-22 90,-12t110,-14t120,10t80,-10V150Z" fill={k.far} />
      <rect y={150} width={400} height={50} fill={k.sea} />
      <path d="M0,150H400V158H0Z" fill={k.deep} />
      <path
        d="M14,176h40M96,188h54M210,172h34M300,186h60"
        stroke="#aebbff"
        strokeWidth={3}
        strokeLinecap="round"
      />
      {[...Array(7)].map((_, i) => (
        <rect key={i} x={X0 + i * U - 1} y={DECK + 6} width={6} height={36} fill={INK} />
      ))}
      <rect x={14} y={DECK} width={end - 14} height={9} fill={wood} />
      <rect x={14} y={DECK + 6} width={end - 14} height={3} fill={shade} />
      {[...Array(6)].map(
        (_, i) =>
          X0 + i * U >= x - 1 && (
            <rect
              key={i}
              x={X0 + i * U + 4}
              y={DECK - 7}
              width={U - 8}
              height={7}
              fill="none"
              stroke={k.dark ? IVORY : INK}
              strokeOpacity={0.6}
              strokeDasharray="3 4"
            />
          ),
      )}
      {placed.map((p) => (
        <Piece key={p.id} {...p} locals={pieces.includes("locals")} />
      ))}
      {hour && (
        <g transform={`translate(${end - 4},${DECK})`} fill={k.dark ? "#dfe4ff" : INK}>
          <path
            d="M-3,0L-1,-10L3,0"
            stroke={k.dark ? "#dfe4ff" : INK}
            strokeWidth={2.6}
            fill="none"
          />
          <path d="M-4.5,-9Q-5,-24 0,-24Q5,-24 4.5,-9Z" />
          <circle cy={-28} r={4} />
        </g>
      )}
    </svg>
  );
}
export function School() {
  return (
    <svg viewBox="0 0 400 200" className="pier" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <rect width={400} height={200} fill="#ffe9ae" />
      <circle cx={84} cy={70} r={34} fill="#fff6dc" />
      <path d="M0,160H400V200H0Z" fill="#d9a93a" />
      <rect x={92} y={96} width={216} height={66} fill={ORANGE} />
      <rect x={200} y={96} width={108} height={66} fill="#d94a24" />
      <path d="M160,96V58L200,30L240,58V96Z" fill={IVORY} />
      <path d="M200,30L240,58V96H200Z" fill="#dcd6c6" />
      <circle cx={200} cy={66} r={15} fill="#fff" stroke={INK} strokeWidth={3} />
      <path d="M200,66V56M200,66L207,70" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      {[104, 128, 250, 274].map((x) => (
        <rect key={x} x={x} y={110} width={16} height={24} fill={x < 200 ? AMBER : IVORY} />
      ))}
      <rect x={186} y={118} width={28} height={44} fill={INK} />
      <g transform="translate(318,142)">
        <rect width={64} height={26} rx={5} fill={INK} />
        <rect x={5} y={5} width={12} height={9} fill={AMBER} />
        <rect x={21} y={5} width={12} height={9} fill={AMBER} />
        <rect x={37} y={5} width={12} height={9} fill={AMBER} />
        <circle cx={15} cy={27} r={6} fill={IVORY} stroke={INK} strokeWidth={3} />
        <circle cx={48} cy={27} r={6} fill={IVORY} stroke={INK} strokeWidth={3} />
      </g>
    </svg>
  );
}
export function Green() {
  return (
    <svg viewBox="0 0 400 200" className="pier" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <rect width={400} height={200} fill="#dcebe2" />
      {[
        [10, 120, "#b9cfc3"],
        [70, 150, "#a4c0b1"],
        [270, 160, "#a4c0b1"],
        [335, 125, "#b9cfc3"],
      ].map(([x, h, c]) => (
        <g key={x as number}>
          <rect
            x={x as number}
            y={170 - (h as number)}
            width={56}
            height={h as number}
            fill={c as string}
          />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2].map((k) => (
              <rect
                key={r + "" + k}
                x={(x as number) + 8 + k * 15}
                y={182 - (h as number) + r * 22}
                width={8}
                height={11}
                fill={IVORY}
              />
            )),
          )}
        </g>
      ))}
      <path d="M0,168q100,-26 200,-14t200,10V200H0Z" fill={SAGE} />
      <path d="M120,200q60,-34 90,-44q10,14 60,44Z" fill="#e9dfc4" />
      <g transform="translate(0,28)">
        <Tree x={150} y={138} s={2.3} />
        <Tree x={262} y={140} s={1.7} />
        <Tree x={106} y={142} s={1.2} />
      </g>
    </svg>
  );
}
