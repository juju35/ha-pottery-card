import assert from "node:assert/strict";
import { test } from "node:test";
import * as csstree from "css-tree";
import { mod } from "./source.mjs";

const { PT_CSS, heatOf, potteryScene } = mod;

test("all CSS rules parse cleanly with css-tree", () => {
  const errors = [];
  csstree.parse(PT_CSS, { onParseError: (err) => errors.push(err.message) });
  assert.deepEqual(errors, []);
});

test("charter: no filled buttons, 10 px tiles, 90 px banner, 40 px badge", () => {
  const ast = csstree.parse(PT_CSS);
  let buttonTransparent = false;
  let hoverTintOk = false;
  let tileRadiusOk = false;
  let bannerHeightOk = false;
  let badgeSizeOk = false;

  csstree.walk(ast, {
    visit: "Rule",
    enter(node) {
      const sel = csstree.generate(node.prelude);
      const block = csstree.generate(node.block);
      if (sel === "button" && block.includes("background:transparent")) buttonTransparent = true;
      if (sel === "button:hover" && block.includes("8%")) hoverTintOk = true;
      if (sel === ".tile" && block.includes("border-radius:10px")) tileRadiusOk = true;
      if (sel === ".banner" && block.includes("height:90px")) bannerHeightOk = true;
      if (sel === ".badge" && block.includes("width:40px") && block.includes("height:40px")) badgeSizeOk = true;
    },
  });

  assert.ok(buttonTransparent && hoverTintOk && tileRadiusOk && bannerHeightOk && badgeSizeOk);
});

test("the scene is drawn by day and by night, without round halos, and with ids of its own", () => {
  for (const night of [false, true]) {
    const state = { night, degrees: "980°", heat: 3, phase: "ramp", animate: true };
    const svg = potteryScene({ ...state, uid: "t1" });
    assert.ok(svg.includes('viewBox="0 0 520 90"') && svg.includes('id="t1sky"'));
    assert.ok(!svg.includes("radialGradient"));
    assert.ok(!/undefined|NaN|@/.test(svg));
    assert.ok(!potteryScene({ ...state, uid: "t2" }).includes('"t1'));
  }
});

test("the scene follows what the card knows", () => {
  const scene = (state) => potteryScene({ night: false, uid: "t1", degrees: "980°", heat: 3, phase: "ramp", animate: true, ...state });
  assert.ok(scene().includes(">980°</text>") && scene({ degrees: "" }).includes(">—</text>"));
  assert.equal(new Set([0, 1, 2, 3, 4].map((heat) => scene({ heat }))).size, 5);
  assert.ok(!scene({ phase: "idle", heat: 0 }).includes("<animate"), "the door is shut");
  assert.notEqual(scene({ phase: "complete", heat: 0 }), scene({ phase: "cooling", heat: 0 }));
  assert.deepEqual([null, 20, 600, 800, 1000, 1220].map((temp) => heatOf({ temp, tempUnit: "°C" })), [0, 0, 1, 2, 3, 4]);
  assert.equal(heatOf({ temp: 1832, tempUnit: "°F" }), 3);
});

test("the ground bar keeps one plain colour: the veil behind the title stops above it", () => {
  const veil = mod.PT_CSS.match(/\.banner \.scrim \{([^}]*)\}/)[1];
  assert.match(veil, /inset: 0 0 8px;/);
});
