import assert from "node:assert/strict";
import { test } from "node:test";
import { mod } from "./source.mjs";

const { kilnData, normalizeConfig } = mod;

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
  const d = kilnData(hass, {});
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
