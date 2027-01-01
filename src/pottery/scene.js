// The illustrated header (90 px, by day and by night) and the icons.
import { disc, line, oval, paving, place, rect, round, sceneSvg, shadow, shape, srand, text, times } from "./scene-kit.js";

export const PT_ICONS = {
  kiln: "M19 19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V12H3V10H21V12H19V19Z",
  expand: "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",
  collapse: "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z",
};

export const svgPath = (d, cls = "icon") =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export function zoomButton(open, t) {
  const label = t(open ? "zoom_out" : "zoom_in");
  return `<button class="zoom" type="button" title="${label}" aria-label="${label}" aria-expanded="${open}">${svgPath(open ? PT_ICONS.collapse : PT_ICONS.expand)}</button>`;
}

// The front-loading kiln. `degrees`: what its controller shows; `heat`: from 0 (cold) to 4 (white hot), the colour of
// the ware and of the chamber; `phase`: the door is shut while the kiln rests, and the glazed ware is inside once done.
const drawPottery = ({ night, degrees, heat, phase, animate }) => {
  const bricks = (x, y, w, h, l) => { let d = ""; for (let r = 0; r * 4 < h; r++) { d += `M${x} ${y + r * 4}H${x + w}`; for (let i = r % 2 ? 4 : 0; i < w; i += 8) d += `M${x + i} ${y + r * 4}v4`; } return line(d, l, 0.45); };
  srand(241);
  const turned = (x, base, pts, c, hi, sh, extra = "") => {
  const side = (s) => pts.map(([r, h]) => [x + s * r, base - h]);
  const smooth = (q) => q.slice(1).map((p, i) => { const a = q[i], m = [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2]; return i ? `Q${round(a[0])} ${round(a[1])} ${round(m[0])} ${round(m[1])}` : `L${round(m[0])} ${round(m[1])}`; }).join("") +
    `L${round(q.at(-1)[0])} ${round(q.at(-1)[1])}`;
  const l = side(-1), r = side(1).reverse();
  const inner = (k0, k1) => { const a = pts.map(([q, h]) => [x + q * k0, base - h]), b = pts.map(([q, h]) => [x +
    q * k1, base - h]).reverse(); return `M${round(a[0][0])} ${round(a[0][1])}${smooth(a)}L${round(b[0][0])} ${round(b[0][1])}${smooth(b)}Z`; };
  return shape(`M${round(l[0][0])} ${round(l[0][1])}${smooth(l)}L${round(r[0][0])} ${round(r[0][1])}${smooth(r)}Z`, c, extra) +
    shape(inner(0.42, 1), sh) + shape(inner(-0.72, -0.44), hi);
};
  const ware = [["#4f8f86", "#a9d8cf", "#326a62"], ["#c98a4b", "#ecc48e", "#9a6431"], ["#5f7fa8", "#a9c2de", "#425d82"], ["#d8cdb8", "#f6efe0", "#b3a589"]];
  const vase = (x, b, k, c) => turned(x, b, [[[4, 0], [7, 5], [7, 11], [3, 15], [4.4, 18]], [[5, 0], [8, 3], [9, 8], [9.4, 10]], [[3.6, 0], [6, 4], [6.4, 9], [5.4, 13]], [[3, 0], [5, 6], [3, 12], [2, 17], [3, 20]]][k], ...ware[c]) +
    oval(x, b - [18, 10, 13, 20][k], [4.4, 9.4, 5.4, 3][k], 1.1, "#3a2a22", 'opacity=".55"');
  const shelfRack = (x, w) => rect(x, 24, 2.6, 58, "#8a5a33") + rect(x + w - 2.6, 24, 2.6, 58, "#8a5a33") + [30, 55].map((y) => rect(x - 2, y, w +
    4, 3, "#b98a58") + rect(x - 2, y, w + 4, 0.9, "#dcb783") + rect(x, y + 3, w, 1.2, "#2b1a0e", 0, 'opacity=".25"')).join("");
  const fired = [[398, 43, 0], [414, 43, 1], [426, 43, 3], [400, 67, 1], [416, 67, 0], [427, 67, 2]];
  const HEAT = [null, ["#8f2f1c", "#c2553a", "#6b2013", "#a8381a"], ["#c8431b", "#ef8a4f", "#96300f", "#e0602a"], ["#e8561c", "#ffd98a", "#b53a10", "#ffc46b"], ["#ff9b3d", "#fff3cf", "#ee7420", "#fff0b0"]];
  const SHAPES = [[[3.4, 0], [6, 5], [5.6, 10], [2.6, 13], [3.4, 15]], [[4, 0], [6.4, 3], [7, 8]], [[3, 0], [4.6, 4], [4.4, 10]], [[2.4, 0], [4, 5], [2.4, 11], [2.6, 15]]];
  const hue = HEAT[heat];
  const pots = fired.map(([x, y, k], i) => turned(x, y, SHAPES[k], ...(hue ?? (phase === "complete" ? ware[(i * 3) % 4] : ["#b9a48c", "#dccab2", "#917d66"])))).join("");
  const flicker = animate && heat > 1 ? '<animate attributeName="opacity" values=".95;.7;.95" dur="3s" repeatCount="indefinite"/>' : "";
  const chamber = rect(389, 43, 44, 2, hue ? "#5a2410" : "#a8927a") + (hue ? `<g>${flicker}${rect(389, 23, 44, 44, hue[3], 0, `opacity="${0.2 + heat * 0.1}"`)}${line(times(5, (i) => `M389 ${27 + i * 9}q2 2 4 0${"t4 0".repeat(10)}`), hue[3], 1)}</g>` : "") +
    pots;
  const shut = phase === "idle";
  const door = shut
    ? rect(378, 13, 64, 64, "#93a1ab", 1.4) + rect(378, 13, 64, 1.6, "#cdd6dc", 0.6) + rect(383, 18, 54, 54, "#82909b", 1) +
      line("M383 72V18H437", "#5f6d78", 0.8) + disc(410, 45, 6.4, "#5a6771") + disc(410, 45, 4, "#22303a") + disc(408.8, 43.6, 1.2, "#8fa3b0") +
      rect(430, 40, 4, 14, "#39424b", 1.4) + [22, 62].map((y) => rect(375, y, 6, 7, "#39424b", 1)).join("")
    : shape("M452 10L478 3V82L452 78Z", "#93a1ab") + shape("M455 15L475 10V76L455 73Z", "#e6d6bb") + line(times(6, (i) => `M455 ${24 + i * 9}L475 ${20.6 + i * 10}`), "#c4ae88", 0.8) +
      line("M478 3V82", "#5a6771", 1.4) + rect(449, 20, 5, 6, "#39424b", 1) + rect(449, 62, 5, 6, "#39424b", 1);
  const ink = ["#9fb0c4", "#ef8a4f", "#ff9b3d", "#ff9b3d", "#ffd98a"][heat];
  return {
    sky: ["#e4dccd", "#efe8db"],
    back: bricks(0, 0, 520, 82, "#d8cdb8"),
    front: `<g class="wide">${shelfRack(290, 62) + vase(301, 30, 0, 0) + vase(320, 30, 1, 3) + vase(340, 30, 3, 2) + vase(300, 55, 2, 1) + vase(318, 55, 3, 3) + vase(338, 55, 1, 0) + vase(304, 81, 1, 2) + vase(326, 81, 0, 1) + vase(341, 81, 2, 3)}</g>` +
    `<g class="near">${shadow(416, 82, 50, 0.3) + rect(374, 8, 78, 70, "#7f8d98", 3) + rect(374, 8, 78, 5, "#b4c0c8", 2) + rect(440, 13, 12, 65, "#65737e") + rect(380, 78, 7, 4, "#39424b") + rect(438, 78, 7, 4, "#39424b") + rect(382, 16, 58, 58, "#e6d6bb", 1) + bricks(382, 16, 58, 58, "#c4ae88") + rect(389, 23, 44, 44, hue ? "#4a2418" : "#8d7a63") +
    door + line("M400 8V0M414 8V0", "#8f9aa3", 5) + line("M399 8V0M413 8V0", "#d5dde2", 1.2)}</g>` + `<g class="far">${place(498, 82, shadow(0, 0, 13) +
      rect(-12, -50, 24, 30, "#3b4650", 2) + rect(-12, -50, 24, 1.6, "#6c7984", 1) + rect(-9.6, -46, 19.2, 9, "#10171d", 1) +
      times(3, (i) => disc(-6 + i * 6, -29, 1.8, ["#3ba55d", "#c9d5dc", "#c0392b"][i])) + rect(-1.4, -20, 2.8, 20, "#4a525c") +
      rect(-7, -2, 14, 2, "#4a525c", 1))}</g>`,
    ground: paving("#b9a48a", "#8d795f").replace("#d3d7da", "#d9c7ad"),
    glow: `<g class="near">${shut ? "" : chamber + (heat > 1 ? shape(night ? "M389 67H433L456 82H356Z" : "M389 67H433L448 82H366Z", "#ff9b3d", `opacity="${night ? 0.35 : 0.22}"`) : "")}</g>` +
      `<g class="far">${text(498, 42.6, Math.min(6.6, 24 / Math.max(1, degrees.length)), ink, degrees || "—")}</g>`,
    indoors: true,
  };
};

export const potteryScene = (state) => sceneSvg(drawPottery, state);
