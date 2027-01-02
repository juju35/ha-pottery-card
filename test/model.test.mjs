import assert from "node:assert/strict";
import { test } from "node:test";
import { mod } from "./source.mjs";

const { findKiln, kilnData, normalizeConfig } = mod;

test("discovers kiln temperature sensor and skips hidden/diagnostic entities", () => {
  const hass = {
    entities: {
      "sensor.kiln_temperature": {},
      "sensor.kiln_diag": { entity_category: "diagnostic" },
    },
    states: {
      "sensor.kiln_temperature": { state: "980", attributes: { device_class: "temperature" } },
      "sensor.kiln_diag": { state: "42", attributes: {} },
    },
  };
  const d = kilnData(hass, { temperature_entity: findKiln(hass) });
  assert.equal(d.temp, 980);
  assert.equal(d.phase, "ramp");
  assert.equal(d.tone, "firing");
});

test("normalizeConfig defaults and phase handling", () => {
  const cfg = normalizeConfig({ layout: "bad", target_temp: 1250 });
  assert.equal(cfg.layout, "kiln");
  assert.equal(cfg.target_temp, 1250);
  const cool = kilnData({}, { phase: "cooling", temperature: 400 });
  assert.equal(cool.tone, "cooling");
});

test("« four » is not a kiln, and nothing is made up", () => {
  const hass = { states: { "sensor.four_seasons_temperature": { state: "21", attributes: { device_class: "temperature" } } } };
  assert.equal(findKiln(hass), null);
  const k = kilnData({}, {});
  assert.deepEqual([k.temp, k.targetTemp, k.energy, k.costPerKwh, k.cone], [null, null, null, null, ""]);
  assert.deepEqual([k.schedule, k.firings, k.actualCurve], [[], [], []]);
});

test("editing the configuration invalidates discovery immediately", () => {
  const card = Object.create(mod.PotteryCard.prototype);
  card._render = () => {};
  const hass = { entities: {}, states: {} };
  card.setConfig({});
  card.hass = hass;
  const before = card._watched();
  card.setConfig({ title: "Updated" });
  card.hass = hass;
  assert.deepEqual(card._watched(), before);
  assert.ok(card._foundAt > 0);
});

test("automatic phase uses the same threshold in Fahrenheit and Celsius", () => {
  const hass = { config: { unit_system: { temperature: "°F" } } };
  assert.equal(mod.kilnData(hass, { temperature: 212 }).phase, "idle");
  assert.equal(mod.kilnData(hass, { temperature: 320 }).phase, "ramp");
});
