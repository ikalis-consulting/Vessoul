// The old pier at five hours of one day, and the thing each person leaves on the bench.
import type { Hour, Token } from "./story";
import type { PersonId } from "./data";
const INK = "#171717",
  ORANGE = "#FF6238",
  COBALT = "#526DFF",
  AMBER = "#F4C95D",
  IVORY = "#F7F5EF",
  SAGE = "#78AE91",
  LAV = "#A78BFA";
export const SKY: Record<
  Hour,
  { sky: string; far: string; sea: string; deep: string; orb: string; oy: number; dark: boolean }
> = {
  dusk: {
    sky: "#A78BFA",
    far: "#8d6fe6",
    sea: "#3c3f9e",
    deep: "#2e3080",
    orb: ORANGE,
    oy: 118,
    dark: false,
  },
  dawn: {
    sky: "#27306f",
    far: "#1f2659",
    sea: "#161b45",
    deep: "#101434",
    orb: "#dfe4ff",
    oy: 46,
    dark: true,
  },
  morning: {
    sky: "#ffd9cd",
    far: "#ffc2af",
    sea: "#7f93ff",
    deep: COBALT,
    orb: ORANGE,
    oy: 104,
    dark: false,
  },
  noon: {
    sky: "#e9ecff",
    far: "#cfd7ff",
    sea: COBALT,
    deep: "#3c53d6",
    orb: AMBER,
    oy: 38,
    dark: false,
  },
  night: {
    sky: "#1d1f38",
    far: "#16182c",
    sea: "#0f1122",
    deep: "#0b0c19",
    orb: AMBER,
    oy: 44,
    dark: true,
  },
};
const G = 150;
/** A simple standing figure. `face` -1 looks left. */
const Body = ({
  x,
  c,
  hat,
  s = 1,
  face = 1,
}: {
  x: number;
  c: string;
  hat?: string;
  s?: number;
  face?: number;
}) => (
  <g transform={`translate(${x},${G}) scale(${s * face},${s})`}>
    <path d="M-4,0L-1,-16L4,0" stroke={INK} strokeWidth={4} fill="none" strokeLinejoin="round" />
    <path d="M-7,-15Q-8,-37 0,-37Q8,-37 7,-15Z" fill={c} />
    <circle cy={-43} r={6} fill="#8b5e42" />
    {hat && <path d="M-7,-44Q-6,-52 0,-52Q6,-52 7,-44H11V-42H-7Z" fill={hat} />}
  </g>
);
const Glove = ({ x, y }: { x: number; y: number }) => (
  <path
    transform={`translate(${x},${y})`}
    d="M-4,0H4V7L7,9Q8,12 4,12V15Q3,18 1,16Q-1,18 -2,16Q-4,17 -4,14Z"
    fill={ORANGE}
    stroke={INK}
    strokeWidth={0.8}
  />
);
const Parcel = ({ x, y, w = 14, h = 11 }: { x: number; y: number; w?: number; h?: number }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} fill="#d9c9a5" />
    <path d={`M0,${-h}V0M${-w / 2},${-h / 2}H${w / 2}`} stroke={ORANGE} strokeWidth={1.6} />
  </g>
);
const Ferry = () => (
  <g transform="translate(318,150)">
    <path d="M-34,8H40L32,24H-26Z" fill={IVORY} />
    <rect x={-22} y={-8} width={48} height={16} fill={IVORY} />
    <rect x={-22} y={-8} width={48} height={5} fill={ORANGE} />
    {[-16, -6, 4, 14].map((d) => (
      <rect key={d} x={d} y={0} width={6} height={5} fill={AMBER} />
    ))}
    <rect x={2} y={-22} width={9} height={14} fill={INK} />
    <path
      d="M6,-26q6,-8 14,-6t16,-8"
      stroke={IVORY}
      strokeWidth={3}
      fill="none"
      strokeLinecap="round"
      opacity={0.7}
    />
  </g>
);

export type Cast = "ferry" | "bench" | PersonId | "empty";
export function OldPier({ hour, cast = "empty", alt }: { hour: Hour; cast?: Cast; alt: string }) {
  const k = SKY[hour],
    lit = k.dark,
    wood = lit ? "#7b7492" : "#d9c9a5",
    shade = lit ? "#4e4966" : "#b9a67d",
    line = lit ? "#c9cbe8" : INK;
  const glove = cast === "neighbor" || cast === "cafe" || cast === "renter";
  return (
    <svg
      viewBox="0 0 480 240"
      className="old"
      role="img"
      aria-label={alt}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width={480} height={240} fill={k.sky} />
      <circle
        cx={hour === "noon" ? 250 : 360}
        cy={k.oy}
        r={hour === "dusk" || hour === "morning" ? 26 : 17}
        fill={k.orb}
      />
      {lit && <circle cx={367} cy={k.oy - 5} r={15} fill={k.sky} />}
      {lit &&
        [
          [40, 24],
          [96, 50],
          [178, 22],
          [226, 58],
          [290, 30],
          [430, 60],
          [456, 22],
        ].map(([x, y]) => <circle key={x} cx={x} cy={y} r={1.6} fill={IVORY} />)}
      <path d="M0,170V122q60,-26 130,-10t140,-8t120,6t90,-8V170Z" fill={k.far} />
      <rect y={162} width={480} height={78} fill={k.sea} />
      <path d="M0,162H480V171H0Z" fill={k.deep} />
      <path
        d="M130,204h46M236,218h60M330,196h36M404,214h50"
        stroke={lit ? "#7a83d6" : "#cfd7ff"}
        strokeWidth={3}
        strokeLinecap="round"
      />
      {cast === "ferry" && <Ferry />}
      {[104, 170, 236, 302, 368, 424].map((x) => (
        <rect key={x} x={x} y={G + 8} width={7} height={48} fill={lit ? "#2f2b45" : INK} />
      ))}
      <path d={`M0,${G}H96V240H0Z`} fill={lit ? "#3a3654" : SAGE} />
      <rect x={90} y={G} width={352} height={10} fill={wood} />
      <rect x={90} y={G + 7} width={352} height={4} fill={shade} />
      {/* the café, its light always on in the dark */}
      {lit && <path d={`M58,${G - 34}L196,${G}H58Z`} fill={AMBER} opacity={0.35} />}
      <rect x={8} y={G - 58} width={66} height={58} fill={lit ? "#4e4966" : IVORY} />
      <rect x={8} y={G - 68} width={66} height={10} fill={lit ? "#2f2b45" : INK} />
      <rect
        x={14}
        y={G - 38}
        width={26}
        height={20}
        fill={lit || cast === "cafe" ? AMBER : COBALT}
      />
      <rect x={50} y={G - 34} width={17} height={34} fill={lit ? "#2f2b45" : INK} />
      <circle cx={58} cy={G - 44} r={4.5} fill={lit ? AMBER : "#dcd6c6"} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          d={`M${6 + i * 12},${G - 58}h12v7a6,6 0 0 1 -12,0Z`}
          fill={i % 2 ? IVORY : ORANGE}
          opacity={lit ? 0.75 : 1}
        />
      ))}
      {/* the timetable nobody took down */}
      <path d={`M124,${G}V${G - 46}`} stroke={line} strokeWidth={3} />
      <rect
        x={110}
        y={G - 62}
        width={28}
        height={24}
        rx={2}
        fill={IVORY}
        stroke={line}
        strokeWidth={1.5}
      />
      <path
        d={`M115,${G - 55}h18M115,${G - 50}h18M115,${G - 45}h11`}
        stroke={COBALT}
        strokeWidth={2}
      />
      {/* rail and bench */}
      <path
        d={`M300,${G - 18}H430M304,${G}V${G - 20}M346,${G}V${G - 20}M388,${G}V${G - 20}M428,${G}V${G - 20}`}
        stroke={line}
        strokeWidth={2.4}
        fill="none"
      />
      <path
        d={`M196,${G - 14}H266M202,${G}V${G - 30}M260,${G}V${G - 30}M198,${G - 27}H264`}
        stroke={lit ? "#a79fc4" : "#7c5a36"}
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
      {cast === "bench" &&
        [206, 221, 236].map((x, i) => (
          <Parcel key={x} x={x} y={G - 17} w={12 + (i % 2) * 2} h={9 + i * 2} />
        ))}
      {cast === "bench" && <Parcel x={251} y={G - 17} w={11} h={13} />}
      {glove && <Glove x={368} y={G - 20} />}
      {cast === "deckhand" && (
        <g transform="translate(330,176)">
          <path d="M-46,0H46L36,22H-36Z" fill={ORANGE} />
          <path d="M0,0H46L36,22H0Z" fill="#d94a24" />
          <rect x={-30} y={-22} width={26} height={22} fill={IVORY} />
          <rect x={-25} y={-17} width={9} height={8} fill={AMBER} />
          <path d="M18,0V-34" stroke={IVORY} strokeWidth={2.5} />
        </g>
      )}
      {cast === "renter" && (
        <g transform="translate(350,182)">
          <path d="M-34,0H34L27,16H-27Z" fill={ORANGE} />
          <rect x={-22} y={-15} width={18} height={15} fill={IVORY} />
        </g>
      )}
      {cast === "deckhand" && (
        <g>
          <path
            d={`M284,${G}V178M296,${G}V178M284,${G + 8}H296M284,${G + 17}H296`}
            stroke={line}
            strokeWidth={2}
          />
          <Body x={272} c={AMBER} hat={ORANGE} face={-1} />
        </g>
      )}
      {cast === "neighbor" && (
        <g>
          <Body x={286} c={SAGE} hat={INK} />
          <path
            d={`M292,${G - 24}Q306,${G - 14} 312,${G - 12}`}
            stroke={INK}
            strokeWidth={1.6}
            fill="none"
          />
          <path
            d={`M308,${G}V${G - 8}H326V${G}M326,${G - 9}l5,-6h7v5l-5,3M308,${G - 9}l-5,-6`}
            stroke={INK}
            strokeWidth={5}
            fill="none"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </g>
      )}
      {cast === "cafe" && (
        <g>
          <Body x={86} c={ORANGE} />
          <path d={`M82,${G - 32}h8v17h-8Z`} fill={IVORY} />
          <path d={`M95,${G - 27}h10l-1.5,6h-7Z`} fill={IVORY} stroke={INK} strokeWidth={1} />
          <path
            d={`M98,${G - 31}q-2,-3 0,-6M102,${G - 31}q-2,-3 0,-6`}
            stroke={INK}
            strokeWidth={1.2}
            fill="none"
          />
        </g>
      )}
      {cast === "renter" && (
        <g transform={`translate(230,${G - 14})`}>
          <path d="M0,-2H13V14" stroke={INK} strokeWidth={5} fill="none" strokeLinejoin="round" />
          <path d="M-7,0Q-8,-22 0,-22Q8,-22 7,0Z" fill={LAV} />
          <circle cy={-28} r={6} fill="#8b5e42" />
          <path d="M9,-14l9,-3v10l-9,3Z" fill={IVORY} />
        </g>
      )}
      {/* always someone at the end */}
      {cast !== "ferry" && cast !== "bench" && (
        <g transform={`translate(434,${G})`}>
          <path
            d="M-3.5,0L-1,-14L3.5,0"
            stroke={lit ? "#dfe4ff" : INK}
            strokeWidth={3.4}
            fill="none"
          />
          <path d="M-6,-13Q-7,-33 0,-33Q7,-33 6,-13Z" fill={lit ? "#dfe4ff" : INK} />
          <circle cy={-38.5} r={5.2} fill={lit ? "#dfe4ff" : INK} />
        </g>
      )}
    </svg>
  );
}

/** The thing that stands for a person. Drawn in a 48 box. */
export function Thing({ id }: { id: PersonId | Token | "parcel" | "you" }) {
  const p = {
    fill: "none",
    stroke: IVORY,
    strokeWidth: 3,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  const d: Record<string, React.ReactNode> = {
    deckhand: (
      <g {...p}>
        <circle cx={24} cy={25} r={14} />
        <circle cx={24} cy={25} r={8} stroke={AMBER} />
        <path d="M35,17L41,9M34,34q6,2 7,7" />
      </g>
    ),
    neighbor: (
      <g {...p}>
        <ellipse cx={16} cy={14} rx={9} ry={6} transform="rotate(-35 16 14)" />
        <path d="M20,20Q30,24 21,30T30,36" />
        <circle cx={35} cy={37} r={4.5} stroke={AMBER} />
      </g>
    ),
    cafe: (
      <g {...p}>
        <path d="M10,20H32V31a8,8 0 0 1 -8,8H18a8,8 0 0 1 -8,-8ZM32,23h4a4.5,4.5 0 0 1 0,9H32" />
        <path d="M17,14q-3,-3 0,-7M25,14q-3,-3 0,-7" stroke={AMBER} />
      </g>
    ),
    renter: (
      <g {...p}>
        <circle cx={16} cy={17} r={8} />
        <path d="M22,23L39,40M33,34l5,-5M28,29l4,-4" />
        <circle cx={16} cy={17} r={1.5} stroke={AMBER} />
      </g>
    ),
    shell: (
      <g {...p}>
        <path d="M24,39L8,24a16,16 0 0 1 32,0Z" />
        <path d="M24,39V9M24,39L14,13M24,39L34,13" stroke={AMBER} strokeWidth={2.4} />
      </g>
    ),
    umbrella: (
      <g {...p}>
        <path d="M7,25a17,17 0 0 1 34,0q-4,-4 -8.5,0q-4.500,-4 -8.500,0q-4,-4 -8.500,0q-4,-4 -8.500,0Z" />
        <path d="M24,25V37a4,4 0 0 1 -8,0" stroke={AMBER} />
      </g>
    ),
    bell: (
      <g {...p}>
        <path d="M9,31a15,15 0 0 1 30,0Z" />
        <path d="M6,36H42" stroke={AMBER} />
        <path d="M24,16V11" />
      </g>
    ),
    lantern: (
      <g {...p}>
        <path d="M15,18H33V38H15ZM12,38H36M18,18l2,-6h8l2,6M20,8a5,5 0 0 1 8,0" />
        <path d="M24,33q-5,-4 0,-10q5,6 0,10Z" stroke={AMBER} />
      </g>
    ),
    notebook: (
      <g {...p}>
        <path d="M13,8H36V40H13Z" />
        <path d="M9,15h7M9,24h7M9,33h7" stroke={AMBER} />
        <path d="M22,18h8M22,25h8" strokeWidth={2.4} />
      </g>
    ),
    parcel: (
      <g {...p}>
        <path d="M9,17H39V39H9Z" />
        <path
          d="M24,17V39M9,27H39M24,17q-10,-2 -7,-7t7,7q-3,-12 7,-7t-7,7"
          stroke={AMBER}
          strokeWidth={2.4}
        />
      </g>
    ),
    you: (
      <text
        x={24}
        y={33}
        textAnchor="middle"
        fill="#fff"
        fontFamily="Space Grotesk, sans-serif"
        fontWeight={700}
        fontSize={26}
      >
        Y
      </text>
    ),
  };
  return (
    <svg viewBox="0 0 48 48" className="thing" aria-hidden>
      {d[id]}
    </svg>
  );
}
