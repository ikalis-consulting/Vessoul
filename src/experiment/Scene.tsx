import type { ReactNode } from "react";

// The cannery lot, drawn flat in the theme's colors. Each part has its own small drawing, so a plan, a Morph
// and the empty lot are all the same picture with different things standing on it.
// Every drawing fills a 150 by 150 box and stands on its bottom edge.

const Windows = ({ x, y, cols, rows }: { x: number; y: number; cols: number; rows: number }) => (
  <>
    {Array.from({ length: cols * rows }, (_, i) => (
      <rect
        key={i}
        className="lit"
        x={x + (i % cols) * 26}
        y={y + Math.floor(i / cols) * 26}
        width="14"
        height="15"
      />
    ))}
  </>
);
const Tree = ({ x, h = 62 }: { x: number; h?: number }) => (
  <>
    <path className="line" d={`M${x} 150v${-h * 0.6}`} />
    <ellipse className="leaf" cx={x} cy={150 - h * 0.72} rx={h * 0.27} ry={h * 0.36} />
  </>
);

const PARTS: Record<string, ReactNode> = {
  a1: (
    <>
      <path className="wall" d="M18 150V28h62v122zM80 150V54h52v96z" />
      <Windows x={29} y={42} cols={2} rows={3} />
      <Windows x={90} y={68} cols={2} rows={2} />
      <path className="door" d="M42 150v-24h16v24zM98 150v-22h16v22z" />
    </>
  ),
  a2: (
    <>
      <path className="wall" d="M14 150V62h122v88z" />
      <Windows x={27} y={72} cols={4} rows={1} />
      <path className="door" d="M25 150v-44h44v44zM81 150v-44h44v44z" />
      <path className="line" d="M25 117h44M25 128h44M81 117h44M81 128h44M8 98h134" />
    </>
  ),
  a3: (
    <>
      <path className="wall" d="M20 150V92h110v58z" />
      <path className="roof" d="M10 94l65-42 65 42z" />
      <path className="door" d="M62 150v-36h26v36z" />
      <rect className="lit" x="32" y="108" width="18" height="18" />
      <rect className="lit" x="100" y="108" width="18" height="18" />
      <path className="line" d="M75 52V24" />
      <path className="flag" d="M75 24h26l-7 8 7 8H75z" />
    </>
  ),
  b1: (
    <>
      <path className="path" d="M0 150c30-20 52 4 78-8s40-18 72-10v18z" />
      <Tree x={28} h={84} />
      <Tree x={118} h={70} />
      <path className="line" d="M58 128h36M58 118h36M62 128v12M90 128v12" />
    </>
  ),
  b2: (
    <>
      <path className="wall" d="M4 112h142v11H4z" />
      <path className="line" d="M18 123v27M50 123v27M82 123v27M114 123v27M140 123v27" />
      <circle className="ink" cx="84" cy="72" r="7" />
      <path className="line" d="M84 79v20l-6 13M84 99l8 13M84 86l18-6M102 80l30-30M132 50v66" />
      <path className="line" d="M26 112V88h22v24" />
    </>
  ),
  b3: (
    <>
      <ellipse className="ice" cx="75" cy="136" rx="68" ry="13" />
      <Tree x={16} h={78} />
      <path className="line" d="M16 78c34 22 84 22 120-6M136 72v64" />
      <circle className="lit" cx="44" cy="91" r="4" />
      <circle className="lit" cx="76" cy="95" r="4" />
      <circle className="lit" cx="108" cy="89" r="4" />
      <circle className="ink" cx="62" cy="106" r="5" />
      <path className="line" d="M62 111l-3 13-7 10M59 124l9 9M62 114l11 5" />
      <circle className="ink" cx="96" cy="108" r="5" />
      <path className="line" d="M96 113l3 12 7 9M99 125l-8 9M96 116l-11 3" />
    </>
  ),
  c1: (
    <>
      <path className="wall" d="M10 150V74h64v76zM74 150V60h66v90z" />
      <path className="awn" d="M6 104h72l-7-18H13zM72 96h72l-7-18H79z" />
      <path className="lit" d="M18 110h26v26H18zM82 102h28v30H82z" />
      <path className="door" d="M52 150v-38h14v38zM118 150v-44h14v44z" />
    </>
  ),
  c2: (
    <>
      <path className="wall" d="M10 150V96a65 52 0 0 1 130 0v54z" />
      <path className="door" d="M54 150v-34a21 21 0 0 1 42 0v34z" />
      <path className="line" d="M10 98h130M42 54v42M75 45v51M108 54v42" />
      <rect className="lit" x="22" y="110" width="20" height="18" />
      <rect className="lit" x="108" y="110" width="20" height="18" />
    </>
  ),
  c3: (
    <>
      <path className="line" d="M10 150V66M140 150V66" />
      <path className="roof" d="M2 68l73-32 73 32z" />
      <path className="awn" d="M26 102h98l-16 30H44z" />
      <path className="line" d="M52 132l-8 18M98 132l8 18M75 102V80M75 80h22v22" />
    </>
  ),
  own: (
    <>
      <path className="line" d="M75 150V96" />
      <path className="wall" d="M30 44h90v56H30z" />
      <circle className="lit" cx="75" cy="68" r="13" />
      <path className="line" d="M69 86h12M75 46v4M52 54l4 4M98 54l-4 4" />
    </>
  ),
};

function Cannery() {
  return (
    <>
      <path className="old" d="M350 300V190l60-34v34l60-34v34l60-34v34l60-34v144z" />
      <path className="old" d="M590 300V222h200v78z" />
      <path className="old" d="M800 300V120h26v180z" />
      <path
        className="pane"
        d="M372 216h30v22h-30zM422 216h30v22h-30zM472 216h30v22h-30zM522 216h30v22h-30zM612 240h34v20h-34zM668 240h34v20h-34zM724 240h34v20h-34z"
      />
      <path
        className="line"
        d="M387 216v22M437 216l15 22M522 227h30M629 240v20M668 260l34-20M440 300v-38h44v38M462 262v38"
      />
    </>
  );
}

/** `parts` stand on the lot in the order given. With none, the old cannery is still there. */
export function Scene({ parts = [], crop = false }: { parts?: readonly string[]; crop?: boolean }) {
  const gap = 480 / Math.max(3, parts.length);
  return (
    <svg
      className="ng-scene"
      viewBox={crop ? "330 96 540 270" : "0 0 1200 420"}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <circle className="sun" cx="930" cy="118" r="52" />
      <path className="hill" d="M0 300V214l150-58 130 48 150-74 190 84 170-62 180 60 230-52v140z" />
      <path
        className="town"
        d="M40 300v-50l26-20 26 20v50zM96 300v-72h44v72zM148 300v-44l30-22 30 22v44zM214 300v-62h40v62zM960 300v-58l28-22 28 22v58zM1022 300v-80h40v80zM1070 300v-46l30-22 30 22v46zM1136 300v-64h40v64z"
      />
      <path className="ground" d="M0 300h1200v32H0z" />
      {parts.length ? (
        parts.map((id, i) => (
          <g key={id} transform={`translate(${360 + gap * i + (gap - 150) / 2} 150)`}>
            {PARTS[id]}
          </g>
        ))
      ) : (
        <Cannery />
      )}
      <path className="line" d="M0 300h1200" />
      <path className="sea" d="M0 332h1200v88H0z" />
      <path
        className="line"
        d="M0 332h1200M300 332v22M420 332v22M540 332v22M660 332v22M780 332v22M900 332v22"
      />
      <path
        className="wave"
        d="M60 372h90M210 394h130M470 376h70M600 400h150M830 372h110M1010 396h120"
      />
      <path className="wall" d="M130 362h104l-16 22h-72z" />
      <path className="line" d="M180 362v-44l30 38h-30" />
    </svg>
  );
}
