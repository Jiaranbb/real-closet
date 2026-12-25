export function hookProfile(i, count, open, pack = 0) {
  const mid = (count - 1) / 2,
    dir = i < mid ? -1 : 1;
  const t = Math.min(1, Math.max(0, open));
  const profile = i === mid ? 0.95 : 2.7 - 0.65 * pack;
  const r = profile + (7.5 - profile) * Math.sin((t * Math.PI) / 2);
  return { dir, r };
}

// Vector wire stays sharp independently of the garment atlas and WebGL resolution.
// The rail is fixed in cabinet space. Only the bottom of the stem follows sway.
export function wardrobeHooks(canvas, count) {
  const ns = "http://www.w3.org/2000/svg";
  const make = (tag, attrs, parent) => {
    const el = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (parent) parent.appendChild(el);
    return el;
  };
  const svg = make("svg", {
    viewBox: "0 0 700 525",
    preserveAspectRatio: "none",
    "aria-hidden": "true",
    style: "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden",
  });
  canvas.before(svg);
  const defs = make("defs", {}, svg);
  // The back of the arch disappears at the top of the brass rail.
  const clip = make("clipPath", { id: "hook-rim" }, defs);
  make("path", { d: "M-16 76H16V125H-16V89.45H0V83.32H-16Z" }, clip);
  const metal = make(
    "linearGradient",
    { id: "hook-brass", gradientUnits: "userSpaceOnUse", x1: 0, x2: 0, y1: 80, y2: 113 },
    defs,
  );
  [
    "#7f501e",
    "#efc67b",
    "#ae7431",
    "#754016",
    "#e6b362",
    "#ffdc97",
    "#bd8a46",
    "#95571e",
    "#e0ac63",
    "#f4cf8a",
    "#ab7334",
  ].forEach((color, i) => make("stop", { offset: i / 10, "stop-color": color }, metal));
  const wires = Array.from({ length: count }, () => {
    const group = make(
      "g",
      { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" },
      svg,
    );
    const parent = make("g", { "clip-path": "url(#hook-rim)" }, group);
    const parts = [
      make("path", { stroke: "#48250f", "stroke-width": 1.48 }, parent),
      make("path", { stroke: "url(#hook-brass)", "stroke-width": 1.05 }, parent),
      make(
        "path",
        { stroke: "#fff0ba", "stroke-width": 0.29, opacity: 0.91, transform: "translate(-.22 -.2)" },
        parent,
      ),
    ];
    return { group, parts };
  });
  return (i, x, open, baseX, baseY, pack = 0) => {
    const { group, parts } = wires[i];
    const { dir, r } = hookProfile(i, count, open, pack);
    const dx = dir * (baseX - x);
    group.setAttribute("transform", "translate(" + x + " 0) scale(" + dir + " 1)");
    const arc = "M" + -r + " 88.2 C" + -r + " 78.45 " + r + " 78.45 " + r + " 88.2";
    // Approach the socket vertically so the wire stays seated during the turn.
    const joinY = Math.min(102, baseY - 3.2);
    const stem = " C" + r + " 95 " + dx + " " + (joinY - 5) + " " + dx + " " + joinY + " V" + baseY;
    for (const path of parts) path.setAttribute("d", arc + stem);
  };
}
