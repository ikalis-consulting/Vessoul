import type { ReactNode } from "react";
import { MORE } from "./drawings";
import type { Backdrop, Scenario } from "./story";

// Each site, drawn flat in the theme's colors. Each part has its own small drawing, so a plan, a Morph
// and the empty site are all the same picture with different things standing on it.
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

export const PARTS: Record<string, ReactNode> = {
  ...MORE,
  homes: (
    <>
      <path className="wall" d="M18 150V28h62v122zM80 150V54h52v96z" />
      <Windows x={29} y={42} cols={2} rows={3} />
      <Windows x={90} y={68} cols={2} rows={2} />
      <path className="door" d="M42 150v-24h16v24zM98 150v-22h16v22z" />
    </>
  ),
  workshops: (
    <>
      <path className="wall" d="M14 150V62h122v88z" />
      <Windows x={27} y={72} cols={4} rows={1} />
      <path className="door" d="M25 150v-44h44v44zM81 150v-44h44v44z" />
      <path className="line" d="M25 117h44M25 128h44M81 117h44M81 128h44M8 98h134" />
    </>
  ),
  hall: (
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
  trail: (
    <>
      <path className="path" d="M0 150c30-20 52 4 78-8s40-18 72-10v18z" />
      <Tree x={28} h={84} />
      <Tree x={118} h={70} />
      <path className="line" d="M58 128h36M58 118h36M62 128v12M90 128v12" />
    </>
  ),
  pier: (
    <>
      <path className="wall" d="M4 112h142v11H4z" />
      <path className="line" d="M18 123v27M50 123v27M82 123v27M114 123v27M140 123v27" />
      <circle className="ink" cx="84" cy="72" r="7" />
      <path className="line" d="M84 79v20l-6 13M84 99l8 13M84 86l18-6M102 80l30-30M132 50v66" />
      <path className="line" d="M26 112V88h22v24" />
    </>
  ),
  rink: (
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
  shops: (
    <>
      <path className="wall" d="M10 150V74h64v76zM74 150V60h66v90z" />
      <path className="awn" d="M6 104h72l-7-18H13zM72 96h72l-7-18H79z" />
      <path className="lit" d="M18 110h26v26H18zM82 102h28v30H82z" />
      <path className="door" d="M52 150v-38h14v38zM118 150v-44h14v44z" />
    </>
  ),
  market: (
    <>
      <path className="wall" d="M10 150V96a65 52 0 0 1 130 0v54z" />
      <path className="door" d="M54 150v-34a21 21 0 0 1 42 0v34z" />
      <path className="line" d="M10 98h130M42 54v42M75 45v51M108 54v42" />
      <rect className="lit" x="22" y="110" width="20" height="18" />
      <rect className="lit" x="108" y="110" width="20" height="18" />
    </>
  ),
  boatyard: (
    <>
      <path className="line" d="M10 150V66M140 150V66" />
      <path className="roof" d="M2 68l73-32 73 32z" />
      <path className="awn" d="M26 102h98l-16 30H44z" />
      <path className="line" d="M52 132l-8 18M98 132l8 18M75 102V80M75 80h22v22" />
    </>
  ),
  stadium: (
    <>
      <path className="wall" d="M6 150V92q69-34 138 0v58z" />
      <path className="awn" d="M6 92q69-34 138 0l-10 14q-59-24-118 0z" />
      <path className="door" d="M58 150v-26h34v26z" />
      <path className="line" d="M24 110v40M42 105v45M108 105v45M126 110v40M14 82V38M136 82V38" />
      <path className="lit" d="M4 26h22v13H4zM124 26h22v13h-22z" />
    </>
  ),
  field: (
    <>
      <path className="path" d="M4 150l20-44h102l20 44z" />
      <ellipse className="line" cx="75" cy="128" rx="18" ry="8" />
      <path className="line" d="M75 106v44M8 106V74h26v32M116 106V74h26v32M8 84h26M116 84h26" />
      <circle className="lit" cx="96" cy="134" r="6" />
    </>
  ),
  crane: (
    <>
      <path
        className="line"
        d="M34 150V30M62 150V30M34 124l28-26M62 124L34 98M34 76l28-26M62 76L34 50"
      />
      <path className="awn" d="M14 20h124v14H14z" />
      <path className="line" d="M118 34v46M48 20V8l70 12M48 8L14 20" />
      <path className="wall" d="M96 80h44v22H96z" />
      <path className="roof" d="M88 128h56v22H88z" />
      <path className="line" d="M102 128v22M116 128v22M130 128v22M108 80v22M124 80v22" />
    </>
  ),
  coldstore: (
    <>
      <path className="wall" d="M8 150V76l134-16v90z" />
      <path className="door" d="M20 150v-46h34v46zM66 150v-46h34v46z" />
      <path className="line" d="M8 92l134-14M122 92v34M108 101l28 16M136 101l-28 16" />
    </>
  ),
  truck: (
    <>
      <path className="path" d="M0 150v-10h150v10z" />
      <path className="wall" d="M10 126V66h78v60z" />
      <path className="awn" d="M88 126V84h26l20 22v20z" />
      <path className="lit" d="M96 92h16l12 14H96z" />
      <circle className="door" cx="34" cy="128" r="12" />
      <circle className="door" cx="112" cy="128" r="12" />
      <path className="line" d="M24 84h50M24 98h32" />
    </>
  ),
  fund: (
    <>
      <path
        className="lit"
        d="M14 150v-14h48v14zM18 136v-14h48v14zM12 122v-14h48v14zM76 150v-14h48v14z"
      />
      <path className="wall" d="M60 66h72v62H60z" />
      <circle className="lit" cx="96" cy="97" r="17" />
      <path className="line" d="M96 87v20M90 92h10M90 102h12M72 66V52h48v14" />
    </>
  ),
  rules: (
    <>
      <path className="wall" d="M26 150V30h74l24 24v96z" />
      <path className="line" d="M100 30v24h24M42 62h40M42 80h64M42 98h64M42 130q12-16 20 0t22-4" />
      <circle className="awn" cx="106" cy="126" r="14" />
      <path className="line" d="M100 126l5 5 8-10" />
    </>
  ),
  hours: (
    <>
      <path className="line" d="M75 150V112" />
      <circle className="wall" cx="75" cy="66" r="46" />
      <path
        className="line"
        d="M75 66V36M75 66l20 14M75 24v8M75 100v8M33 66h8M109 66h8M50 150h50"
      />
      <circle className="ink" cx="75" cy="66" r="4" />
    </>
  ),
  training: (
    <>
      <path className="wall" d="M22 40h106v64H22z" />
      <path
        className="line"
        d="M36 58h46M36 72h30M100 54l16 16M116 54l-16 16M40 104l-12 46M110 104l12 46"
      />
      <circle className="ink" cx="54" cy="116" r="7" />
      <circle className="ink" cx="94" cy="116" r="7" />
      <path className="door" d="M42 150v-16q12-12 24 0v16zM82 150v-16q12-12 24 0v16z" />
    </>
  ),
  stage: (
    <>
      <path className="wall" d="M12 150V60q63-54 126 0v90z" />
      <path className="awn" d="M28 126V76q47-38 94 0v50z" />
      <path className="ground" d="M12 126h126v24H12z" />
      <circle className="ink" cx="76" cy="84" r="7" />
      <path className="line" d="M76 91v20l-8 15M76 111l8 15M62 100l28-8M92 84l-22 24" />
      <circle className="lit" cx="40" cy="62" r="5" />
      <circle className="lit" cx="110" cy="62" r="5" />
    </>
  ),
  bus: (
    <>
      <path className="path" d="M0 150v-10h150v10z" />
      <path className="awn" d="M10 128V58h122v70z" />
      <path className="lit" d="M20 68h24v24H20zM50 68h24v24H50zM80 68h24v24H80z" />
      <path className="door" d="M110 68h16v60h-16z" />
      <circle className="door" cx="38" cy="130" r="11" />
      <circle className="door" cx="92" cy="130" r="11" />
    </>
  ),
  parking: (
    <>
      <path className="path" d="M0 150v-14h150v14z" />
      <path className="line" d="M4 136v14M50 136v14M98 136v14M146 136v14M116 136V44" />
      <path className="awn" d="M8 134v-16h10l8-14h28l10 14h10v16z" />
      <circle className="door" cx="24" cy="136" r="7" />
      <circle className="door" cx="60" cy="136" r="7" />
      <path className="door" d="M96 22h40v40H96z" />
      <path className="sign" d="M109 54V30h10q9 0 9 7t-9 7h-10" />
    </>
  ),
  key: (
    <>
      <path className="wall" d="M20 150V84l55-44 55 44v66z" />
      <path className="roof" d="M8 88l67-54 67 54-10 8-57-45-57 45z" />
      <circle className="lit" cx="58" cy="116" r="14" />
      <path className="line" d="M72 116h40M100 116v12M110 116v9" />
      <circle className="ink" cx="55" cy="116" r="4" />
    </>
  ),
  clinic: (
    <>
      <path className="wall" d="M14 150V60h122v90z" />
      <path className="awn" d="M14 60h122v16H14z" />
      <path className="leaf" d="M67 84h16v12h12v16H83v12H67v-12H55V96h12z" />
      <path className="lit" d="M24 92h20v20H24zM106 92h20v20h-20z" />
      <path className="door" d="M62 150v-20h26v20z" />
    </>
  ),
  crossing: (
    <>
      <path className="ground" d="M0 150v-22h150v22z" />
      <path
        className="ice"
        d="M14 130h16v18H14zM42 130h16v18H42zM70 130h16v18H70zM98 130h16v18H98z"
      />
      <path className="line" d="M130 150V40q0-18-20-18H92" />
      <path className="lit" d="M76 20h26l6 14H70z" />
      <circle className="ink" cx="50" cy="76" r="8" />
      <path className="line" d="M50 84v24l-10 20M50 108l12 20M50 92l-14 12M50 92l16 8" />
    </>
  ),
  square: (
    <>
      <Tree x={24} h={100} />
      <Tree x={126} h={84} />
      <path className="wall" d="M52 138h46v12H52zM60 124h30v14H60z" />
      <path
        className="line"
        d="M75 124V96M75 104q-18-22-22 8M75 104q18-22 22 8M75 96q-8-18-16-10M75 96q8-18 16-10"
      />
    </>
  ),
  quiet: (
    <>
      <path className="wall" d="M4 150V76h44v74zM102 150V64h44v86z" />
      <Windows x={12} y={88} cols={1} rows={2} />
      <Windows x={118} y={78} cols={1} rows={2} />
      <path className="path" d="M48 150v-14h54v14z" />
      <Tree x={75} h={80} />
      <path className="line" d="M56 150v-18M94 150v-18" />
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

/** What is far away and what is underfoot. The harbor is also the made-up town's. */
const FAR: Record<Backdrop, ReactNode> = {
  harbor: (
    <path
      className="town"
      d="M40 300v-50l26-20 26 20v50zM96 300v-72h44v72zM148 300v-44l30-22 30 22v44zM214 300v-62h40v62zM960 300v-58l28-22 28 22v58zM1022 300v-80h40v80zM1070 300v-46l30-22 30 22v46zM1136 300v-64h40v64z"
    />
  ),
  river: (
    <path
      className="town"
      d="M30 300v-90h60v90zM100 300v-64h70v64zM180 300v-110h46v110zM236 300v-70h60v70zM904 300v-74h64v74zM978 300v-120h48v120zM1036 300v-84h66v84zM1112 300v-60h60v60z"
    />
  ),
  street: (
    <path
      className="town"
      d="M0 300v-130h86v130zM92 300v-170h74v170zM172 300v-120h80v120zM258 300v-90h60v90zM882 300v-100h66v100zM954 300v-160h78v160zM1038 300v-120h72v120zM1116 300v-150h84v150z"
    />
  ),
  coast: (
    <path
      className="town"
      d="M30 300v-40l34-26 34 26v40zM120 300v-40l34-26 34 26v40zM210 300v-40l34-26 34 26v40zM930 300v-40l34-26 34 26v40zM1020 300v-40l34-26 34 26v40zM1110 300v-40l34-26 34 26v40z"
    />
  ),
  highway: (
    <path
      className="town"
      d="M0 300v-120h70v120zM76 300v-84h84v84zM166 300v-140h60v140zM232 300v-96h76v96zM892 300v-130h62v130zM960 300v-90h80v90zM1046 300v-150h66v150zM1118 300v-100h82v100z"
    />
  ),
};
const PIER = "M0 332h1200M300 332v22M420 332v22M540 332v22M660 332v22M780 332v22M900 332v22";
const Cars = ({ y, at }: { y: number; at: number[] }) => (
  <>
    {at.map((x) => (
      <g key={x}>
        <path className="awn" d={`M${x} ${y}v-14h14l10-14h32l12 14h14v14z`} />
        <circle className="door" cx={x + 20} cy={y} r="7" />
        <circle className="door" cx={x + 64} cy={y} r="7" />
      </g>
    ))}
  </>
);
const NEAR: Record<Backdrop, ReactNode> = {
  harbor: (
    <>
      <path className="sea" d="M0 332h1200v88H0z" />
      <path className="line" d={PIER} />
      <path
        className="wave"
        d="M60 372h90M210 394h130M470 376h70M600 400h150M830 372h110M1010 396h120"
      />
      <path className="wall" d="M130 362h104l-16 22h-72z" />
      <path className="line" d="M180 362v-44l30 38h-30" />
    </>
  ),
  river: (
    <>
      <path className="sea" d="M0 340q300-22 600 0t600 0v80H0z" />
      <path className="line" d="M0 340q300-22 600 0t600 0" />
      <path className="wave" d="M90 380h120M330 396h90M560 374h140M820 398h110M1000 376h120" />
      <path className="awn" d="M700 372h170l-16 12H716z" />
      <path className="line" d="M740 372l-26 22M780 372l-26 22M820 372l-26 22" />
    </>
  ),
  coast: (
    <>
      <path className="ice" d="M0 332h1200v26q-150 18-300 4t-300 6-300-4-300 4z" />
      <path className="sea" d="M0 366q150-18 300-4t300-2 300-4 300 2v62H0z" />
      <path className="wave" d="M60 390h130M300 402h120M540 388h150M790 404h110M980 388h140" />
    </>
  ),
  street: (
    <>
      <path className="ground" d="M0 332h1200v88H0z" />
      <path className="line" d="M0 332h1200" />
      <path className="lane" d="M20 382h1160" />
      <Cars y={364} at={[130, 560, 980]} />
    </>
  ),
  highway: (
    <>
      <path className="ground" d="M0 332h1200v88H0z" />
      <path className="wall" d="M0 332h1200v14H0z" />
      <path className="line" d="M160 346v74M460 346v74M760 346v74M1060 346v74" />
      <path className="lane" d="M0 412h1200" />
      <Cars y={398} at={[30, 250, 350, 560, 850, 960]} />
    </>
  ),
};

/** `parts` stand on the site in the order given. With none, what is there today still stands. */
export function Scene(props: { s: Scenario; parts?: readonly string[]; crop?: boolean }) {
  const { s, parts = [], crop = false } = props;
  const all = s.plans.flatMap((p) => p.parts);
  const art = parts.length
    ? parts.map((id) => all.find((p) => p.id === id)?.art ?? "own")
    : s.before.filter((x) => x !== "cannery");
  const gap = 480 / Math.max(3, art.length);
  const from = 600 - (gap * art.length) / 2;
  return (
    <svg
      className="ng-scene"
      viewBox={crop ? "330 96 540 270" : "0 0 1200 420"}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <circle className="sun" cx="930" cy="118" r="52" />
      <path className="hill" d="M0 300V214l150-58 130 48 150-74 190 84 170-62 180 60 230-52v140z" />
      {FAR[s.backdrop]}
      <path className="ground" d="M0 300h1200v32H0z" />
      {art.map((id, i) => (
        <g key={`${id}${i}`} transform={`translate(${from + gap * i + (gap - 150) / 2} 150)`}>
          {PARTS[id]}
        </g>
      ))}
      {!parts.length && s.before.includes("cannery") && <Cannery />}
      <path className="line" d="M0 300h1200" />
      {NEAR[s.backdrop]}
    </svg>
  );
}
