const R = 100;
const COUNT = 9;
const STEP = 360 / COUNT;
const TABLE = [26.5, 33.5, 40.5, 47, 53.5, 60, 65.5, 71, 75.5, 79.5, 83.5, 86.5, 92, 99, 100];

export const MAX_ANGLE = 84;

const polar = (radius, angle) => [radius * Math.cos((angle * Math.PI) / 180), radius * Math.sin((angle * Math.PI) / 180)];
const fmt = (value) => value.toFixed(2);

const [sx, sy] = polar(R, -6);
const [ex, ey] = polar(R, 82);
const mx = (sx + ex) / 2;
const my = (sy + ey) / 2;
const length = Math.hypot(mx, my);
const qx = 2 * ((mx / length) * 24) - mx;
const qy = 2 * ((my / length) * 24) - my;
const [px, py] = polar(R * 0.94, 0);
const edge = `M${fmt(ex)} ${fmt(ey)}Q${fmt(qx)} ${fmt(qy)} ${fmt(sx)} ${fmt(sy)}`;
const shape = `M${fmt(sx)} ${fmt(sy)}A${R} ${R} 0 0 1 ${fmt(ex)} ${fmt(ey)}Q${fmt(qx)} ${fmt(qy)} ${fmt(sx)} ${fmt(sy)}Z`;

export function apertureAt(angle) {
  const position = Math.min(Math.max(angle, 0), MAX_ANGLE) / 6;
  const index = Math.floor(position);
  const from = TABLE[index];
  const to = TABLE[Math.min(index + 1, TABLE.length - 1)];
  return from + (to - from) * (position - index);
}

const kinds = ["A", "P", "B"];

export function buildIris(container) {
  const blades = Array.from({ length: COUNT }, (_, index) => {
    const kind = kinds[index % 3];
    return `<g transform="rotate(${fmt(index * STEP)})"><g class="blade">
      <path d="${shape}" fill="rgba(0,0,0,.55)" transform="translate(-2.5 3.5)"/>
      <path d="${shape}" fill="url(#ir-${kind})"/>
      <path d="${shape}" fill="url(#ir-brush)"/>
      <path d="${edge}" fill="none" stroke="url(#ir-edge)" stroke-width=".9"/>
    </g></g>`;
  }).join("");

  const ticks = Array.from({ length: 72 }, (_, index) => {
    const long = index % 6 === 0;
    const [x1, y1] = polar(122, index * 5);
    const [x2, y2] = polar(long ? 128 : 125, index * 5);
    return `<line x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>`;
  }).join("");

  container.innerHTML = `<svg viewBox="-135 -135 270 270" role="presentation" focusable="false">
    <defs>
      <linearGradient id="ir-A" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2a2a"/><stop offset=".35" stop-color="#8d8d8d"/><stop offset=".55" stop-color="#dcdcdc"/><stop offset=".8" stop-color="#4a4a4a"/><stop offset="1" stop-color="#1a1a1a"/></linearGradient>
      <linearGradient id="ir-B" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#141414"/><stop offset=".4" stop-color="#3c3c3c"/><stop offset=".62" stop-color="#9c9c9c"/><stop offset="1" stop-color="#1c1c1c"/></linearGradient>
      <linearGradient id="ir-P" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d1b17"/><stop offset=".35" stop-color="#8a7a58"/><stop offset=".55" stop-color="#d8c5a0"/><stop offset=".78" stop-color="#5a5038"/><stop offset="1" stop-color="#17150f"/></linearGradient>
      <linearGradient id="ir-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <linearGradient id="ir-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1f1f1"/><stop offset=".3" stop-color="#6a6a6a"/><stop offset=".55" stop-color="#d8c5a0"/><stop offset=".8" stop-color="#3a3a3a"/><stop offset="1" stop-color="#bdbdbd"/></linearGradient>
      <pattern id="ir-brush" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="2.2" height=".7" fill="#fff" opacity=".08"/></pattern>
      <clipPath id="ir-clip"><circle r="101"/></clipPath>
    </defs>
    <g clip-path="url(#ir-clip)">${blades}</g>
    <circle r="101.5" fill="none" stroke="rgba(0,0,0,.65)" stroke-width="3"/>
    <circle r="108" fill="none" stroke="url(#ir-ring)" stroke-width="8"/>
    <circle r="113.5" fill="none" stroke="#050505" stroke-width="2"/>
    <circle r="117" fill="none" stroke="rgba(255,255,255,.2)" stroke-width=".7"/>
    <g stroke="rgba(190,190,190,.55)" stroke-width=".6">${ticks}</g>
  </svg>`;

  const nodes = [...container.querySelectorAll(".blade")];
  return {
    set(angle) {
      const value = `rotate(${fmt(-angle)} ${fmt(px)} ${fmt(py)})`;
      nodes.forEach((node) => node.setAttribute("transform", value));
    },
  };
}
