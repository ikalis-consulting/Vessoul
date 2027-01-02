import type { ReactNode } from "react";

// More parts for the chapters. Like the ones in Scene.tsx, each fills a 150 by 150 box and stands on its bottom edge.

const Wheel = ({ x, r = 20 }: { x: number; r?: number }) => (
  <circle className="line" cx={x} cy={148 - r} r={r} />
);
const Leafy = ({ x, h }: { x: number; h: number }) => (
  <>
    <path className="line" d={`M${x} 150v${-h * 0.6}`} />
    <ellipse className="leaf" cx={x} cy={150 - h * 0.7} rx={h * 0.27} ry={h * 0.38} />
  </>
);
const Panes = ({ d }: { d: string }) => <path className="lit" d={d} />;

export const MORE: Record<string, ReactNode> = {
  fence: (
    <>
      <path className="line" d="M4 150V70M52 150V70M98 150V70M146 150V70M0 78h150M0 142h150" />
      <path
        className="wave"
        d="M4 110l48-32M4 142l94-64M30 142l94-64M78 142l68-46M118 142l28-20M52 142L4 110M98 142L4 78M124 142L30 78M146 122L78 78M146 96l-28-18"
      />
    </>
  ),
  trees: (
    <>
      <Leafy x={30} h={104} />
      <Leafy x={118} h={92} />
      <Leafy x={74} h={134} />
    </>
  ),
  bike: (
    <>
      <path className="path" d="M0 150v-8h150v8z" />
      <Wheel x={38} r={24} />
      <Wheel x={112} r={24} />
      <path
        className="line"
        d="M38 124l20-38h40l14 38M58 86l18 38h-38M76 124l22-38M52 76h14M98 86l-4-18h14"
      />
      <circle className="ink" cx="76" cy="124" r="5" />
    </>
  ),
  signal: (
    <>
      <path className="line" d="M54 150V20M44 150h20M108 150v-44M98 150h20" />
      <path className="wall" d="M36 12h36v82H36z" />
      <circle className="awn" cx="54" cy="28" r="9" />
      <circle className="lit" cx="54" cy="53" r="9" />
      <circle className="leaf" cx="54" cy="78" r="9" />
      <path className="wall" d="M92 62h32v44H92z" />
      <path className="line" d="M108 76v14l-6 10M108 90l6 10M101 84h14" />
      <circle className="ink" cx="108" cy="71" r="4" />
    </>
  ),
  hump: (
    <>
      <path className="ground" d="M0 150v-10h150v10z" />
      <path className="lit" d="M24 140q51-26 102 0z" />
      <path className="awn" d="M44 120V98h14l12-18h34l14 18h10v22z" />
      <circle className="door" cx="62" cy="120" r="9" />
      <circle className="door" cx="112" cy="122" r="9" />
      <path className="line" d="M20 140V46" />
      <path className="wall" d="M20 26l20 20-20 20L0 46z" />
      <path className="line" d="M12 50q8-12 16 0" />
    </>
  ),
  play: (
    <>
      <path className="line" d="M20 150V54M52 150V54M20 92h32M20 112h32M20 132h32" />
      <path className="roof" d="M10 56l26-30 26 30z" />
      <path className="awn" d="M52 84c34 4 30 52 84 56v10H112C76 146 78 104 52 98z" />
      <path className="line" d="M98 84V34h46v62M110 34v44M132 34v44M106 78h30" />
    </>
  ),
  garden: (
    <>
      <path className="wall" d="M6 150v-26h62v26zM82 150v-26h62v26z" />
      <path
        className="leaf"
        d="M10 124q8-28 18 0zM30 124q8-34 18 0zM50 124q7-24 15 0zM88 124q8-24 16 0zM106 124q8-36 17 0z"
      />
      <path className="line" d="M134 124V60M134 78q-16-4-16-18M134 92q14-4 14-18" />
      <circle className="lit" cx="134" cy="48" r="13" />
      <circle className="awn" cx="39" cy="108" r="5" />
      <circle className="awn" cx="114" cy="106" r="5" />
      <path className="line" d="M6 137h62M82 137h62" />
    </>
  ),
  cool: (
    <>
      <path className="wall" d="M30 150V82h34v68zM22 70h50v14H22z" />
      <path className="line" d="M47 70c0-26 30-26 30-2M84 78v8M84 96v8M84 114v8" />
      <path className="door" d="M70 126h34v10H70z" />
      <path className="ice" d="M122 60q20 30 0 42q-20-12 0-42z" />
      <path className="line" d="M104 24v20M95 29l18 10M113 29l-18 10" />
    </>
  ),
  furnace: (
    <>
      <path className="old" d="M52 150V82l10-22V30h26v30l10 22v68z" />
      <path
        className="line"
        d="M62 46h26M58 70h34M52 96h46M52 122h46M88 36h20l30 114M108 36l12 114M116 62l12-4M118 92l16-6M120 122l20-8"
      />
      <path className="old" d="M10 150V74q12-16 24 0v76z" />
      <path className="line" d="M34 84h18M10 96h24" />
      <path className="awn" d="M66 150v-18h18v18z" />
      <path className="line" d="M62 30l-6-14h38l-6 14" />
    </>
  ),
  factory: (
    <>
      <path className="wall" d="M8 150V84l34-24v24l34-24v24l34-24v90z" />
      <path className="wall" d="M114 150V26h20v124z" />
      <path className="line" d="M114 42h20M124 18q10-10 22-4" />
      <Panes d="M18 98h20v16H18zM50 98h20v16H50zM82 98h20v16H82z" />
      <path className="door" d="M44 150v-24h32v24z" />
    </>
  ),
  tower: (
    <>
      <path className="wall" d="M40 150V10h70v140z" />
      <path className="wall" d="M18 150V96h22v54zM110 150V74h24v76z" />
      <Panes d="M50 20h12v12H50zM70 20h12v12H70zM90 20h12v12H90zM50 42h12v12H50zM70 42h12v12H70zM90 42h12v12H90zM50 64h12v12H50zM70 64h12v12H70zM90 64h12v12H90zM50 86h12v12H50zM70 86h12v12H70zM90 86h12v12H90zM50 108h12v12H50zM90 108h12v12H90zM116 86h12v12h-12zM116 108h12v12h-12z" />
      <path className="door" d="M66 150v-26h18v26z" />
    </>
  ),
  office: (
    <>
      <path className="old" d="M20 150V22h110v128z" />
      <path
        className="pane"
        d="M30 34h90v12H30zM30 58h90v12H30zM30 82h90v12H30zM30 106h90v12H30z"
      />
      <path className="line" d="M52 34v84M75 34v84M98 34v84M12 22h126" />
      <path className="door" d="M62 150v-22h26v22z" />
      <Panes d="M98 58h22v12H98z" />
    </>
  ),
  school: (
    <>
      <path className="old" d="M8 150V60h134v90z" />
      <path className="roof" d="M50 60l25-26 25 26z" />
      <path className="line" d="M2 60h146M8 104h134M75 34V14M30 60v90M120 60v90" />
      <path
        className="lit"
        d="M38 100V80a9 9 0 0 1 18 0v20zM66 100V80a9 9 0 0 1 18 0v20zM94 100V80a9 9 0 0 1 18 0v20z"
      />
      <path
        className="pane"
        d="M38 140v-22h18v22zM94 140v-22h18v22zM13 118h12v20H13zM125 118h12v20h-12z"
      />
      <path className="door" d="M64 150v-26a11 11 0 0 1 22 0v26z" />
      <path className="flag" d="M75 14h20l-5 6 5 6H75z" />
    </>
  ),
  train: (
    <>
      <path className="ground" d="M0 150v-8h150v8z" />
      <path className="wall" d="M4 134V68h104q32 6 36 44v22z" />
      <Panes d="M14 78h22v22H14zM44 78h22v22H44zM74 78h22v22H74z" />
      <path className="pane" d="M106 78q22 4 28 26h-28z" />
      <path className="awn" d="M4 112h140v10H4z" />
      <circle className="door" cx="30" cy="136" r="8" />
      <circle className="door" cx="54" cy="136" r="8" />
      <circle className="door" cx="108" cy="136" r="8" />
      <path className="line" d="M0 44h150M56 68l12-24 12 24" />
    </>
  ),
  floodwall: (
    <>
      <path className="sea" d="M0 150V92q12-10 24 0t24 0v58z" />
      <path className="wall" d="M48 150V58h34v92z" />
      <path className="line" d="M48 80h34M48 104h34M48 128h34M65 58v22M58 80v24M72 104v24" />
      <Leafy x={122} h={66} />
      <path className="line" d="M82 150h68M92 150v-20M104 150v-20M88 136h20" />
    </>
  ),
  gate: (
    <>
      <path className="wall" d="M10 150V40h20v110zM120 150V40h20v110z" />
      <path className="awn" d="M30 76h90v60H30z" />
      <path className="line" d="M4 40h142M30 76l90 60M120 76l-90 60M52 40v36M98 40v36" />
      <circle className="lit" cx="75" cy="40" r="10" />
    </>
  ),
  pump: (
    <>
      <path className="wall" d="M12 150V86h66v64z" />
      <path className="roof" d="M4 88l41-26 41 26z" />
      <circle className="door" cx="45" cy="118" r="16" />
      <path className="line" d="M45 104v28M31 118h28M78 126h28V76h24v16" />
      <path className="ice" d="M120 92h20v10h-20z" />
      <path className="wave" d="M124 110v30M130 110v36M136 110v30" />
      <path className="lit" d="M44 54l12-28-4 18h12L50 68l4-14z" />
    </>
  ),
  drain: (
    <>
      <path className="ground" d="M0 78h150v72H0z" />
      <circle className="wall" cx="48" cy="114" r="28" />
      <circle className="door" cx="48" cy="114" r="19" />
      <circle className="wall" cx="112" cy="120" r="21" />
      <circle className="door" cx="112" cy="120" r="13" />
      <path className="wave" d="M34 122h28M102 126h20" />
      <path className="lit" d="M66 78l16-36 16 36z" />
      <path className="line" d="M74 60h16M0 78h150" />
    </>
  ),
  raised: (
    <>
      <path
        className="line"
        d="M30 150V92M60 150V92M90 150V92M120 150V92M30 148l30-54M120 148L90 94"
      />
      <path className="wall" d="M20 92V46h110v46z" />
      <path className="roof" d="M8 48l67-36 67 36z" />
      <Panes d="M32 58h22v20H32zM96 58h22v20H96z" />
      <path className="door" d="M66 92V60h18v32z" />
      <path className="wave" d="M0 142h24M126 142h24" />
    </>
  ),
  van: (
    <>
      <path className="path" d="M0 150v-10h150v10z" />
      <path className="wall" d="M6 128V54h86v74z" />
      <path className="awn" d="M92 128V76h26l20 24v28z" />
      <Panes d="M100 84h14l14 18h-28z" />
      <circle className="door" cx="34" cy="130" r="11" />
      <circle className="door" cx="114" cy="130" r="11" />
      <path className="roof" d="M28 86l21-16 21 16v22H28z" />
    </>
  ),
  marsh: (
    <>
      <path className="sea" d="M0 150v-22q19-8 38 0t38 0 38 0 36 0v22z" />
      <path
        className="line"
        d="M14 140q-2-40-10-56M20 140q0-46 8-66M52 142q-4-50-12-66M58 142q2-44 12-60M98 142q-4-44-12-60M104 142q2-50 14-70M132 140q0-36 10-50"
      />
      <path className="awn" d="M36 54h8v22h-8zM114 50h8v22h-8z" />
      <path className="wall" d="M70 66q12-14 24-4l12-2-10 8q-8 14-24 8z" />
      <path className="line" d="M82 78v26M88 78v26" />
    </>
  ),
  reef: (
    <>
      <path className="sea" d="M0 150V96q19-8 38 0t38 0 38 0 36 0v54z" />
      <path className="wall" d="M14 150q-4-30 16-34 8-16 24-6 18-10 24 8 20-10 26 6 24-4 28 26z" />
      <path
        className="line"
        d="M30 138q8-14 16 0M54 130q8-14 16 0M78 140q8-14 16 0M100 138q8-12 14 0M44 118q6-8 12 0"
      />
      <path className="awn" d="M98 74q14-16 28 0l-4 10h-20z" />
      <path className="line" d="M98 76l-10-10M126 76l10-10M104 84l-6 8M120 84l6 8" />
    </>
  ),
  boat: (
    <>
      <path className="sea" d="M0 150v-20q19-8 38 0t38 0 38 0 36 0v20z" />
      <path className="awn" d="M6 104q69 20 138 0-14 30-38 30H44q-24 0-38-30z" />
      <circle className="ink" cx="58" cy="70" r="8" />
      <circle className="ink" cx="98" cy="74" r="8" />
      <path className="line" d="M58 78v32M58 86l22 12M98 82v28M70 62l34 76M98 90l-16 6" />
    </>
  ),
};
