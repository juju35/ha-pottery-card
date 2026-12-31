// Data model, kiln schedule comparison, and energy calculations for ha-pottery-card.

const LAYOUTS = new Set(["kiln", "schedule", "energy"]);
const PHASES = new Set(["idle", "ramp", "hold", "cooling", "complete"]);

const num = (v) => {
  if (v == null || v === "unavailable" || v === "unknown") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

function isHiddenOrDiag(hass, id) {
  const reg = hass?.entities?.[id];
  return Boolean(reg?.hidden_by || reg?.entity_category === "config" || reg?.entity_category === "diagnostic");
}

export function kilnData(hass, config = {}) {
  const states = hass?.states || {};
  let temp = num(config.temperature);
  let energy = num(config.energy);
  let power = num(config.power);

  if (config.temperature_entity && states[config.temperature_entity]) {
    temp = num(states[config.temperature_entity].state);
  }
  if (config.energy_entity && states[config.energy_entity]) {
    energy = num(states[config.energy_entity].state);
  }
  if (config.power_entity && states[config.power_entity]) {
    power = num(states[config.power_entity].state);
  }

  if (temp == null) {
    for (const id of Object.keys(states)) {
      if (isHiddenOrDiag(hass, id)) continue;
      const st = states[id];
      const text = `${id} ${st?.attributes?.friendly_name || ""}`.toLowerCase();
      if (/(kiln|four|pottery)/.test(text) && (text.includes("temp") || st?.attributes?.device_class === "temperature")) {
        temp = num(st.state);
        break;
      }
    }
  }

  const targetTemp = num(config.target_temp) ?? 1220;
  const cone = config.cone || "Cone 6";
  const phase = PHASES.has(config.phase) ? config.phase : temp != null && temp > 150 ? "ramp" : "idle";
  const tone = phase === "ramp" || phase === "hold" ? "firing" : phase === "cooling" ? "cooling" : phase === "complete" ? "ready" : "idle";

  const schedule = Array.isArray(config.schedule) && config.schedule.length
    ? config.schedule
    : [
        { type: "ramp", rate: 100, target: 600, hold: 0, done: true },
        { type: "ramp", rate: 150, target: targetTemp, hold: 15, active: phase === "ramp" || phase === "hold" },
        { type: "cooling", rate: 80, target: 80, hold: 0, active: phase === "cooling" },
      ];

  const actualCurve = Array.isArray(config.actual_curve) && config.actual_curve.length
    ? config.actual_curve
    : [22, 240, 580, 860, temp ?? 980];
  const scheduleCurve = Array.isArray(config.schedule_curve) && config.schedule_curve.length
    ? config.schedule_curve
    : [22, 250, 600, 900, targetTemp, targetTemp, 520, 80];

  const firings = Array.isArray(config.firings) && config.firings.length
    ? config.firings
    : [
        { name: `${cone} Glaze`, date: "2026-12-29", peak: targetTemp, kwh: energy ?? 28.4 },
        { name: "Cone 04 Bisque", date: "2026-12-22", peak: 1060, kwh: 21.8 },
      ];

  return {
    temp,
    targetTemp,
    cone,
    phase,
    tone,
    energy: energy ?? 28.4,
    power: power ?? 0,
    costPerKwh: num(config.cost_per_kwh) ?? 0.25,
    schedule,
    actualCurve,
    scheduleCurve,
    firings,
  };
}

export function normalizeConfig(config = {}) {
  return {
    layout: LAYOUTS.has(config.layout) ? config.layout : "kiln",
    illustration: config.illustration !== false,
    illustration_theme: config.illustration_theme === "day" || config.illustration_theme === "night" ? config.illustration_theme : "auto",
    animations: config.animations !== false,
    zoom: config.zoom !== false,
    title: config.title || "",
    cone: config.cone || "Cone 6",
    target_temp: num(config.target_temp) ?? 1220,
    cost_per_kwh: num(config.cost_per_kwh) ?? 0.25,
    temperature_entity: config.temperature_entity,
    energy_entity: config.energy_entity,
    power_entity: config.power_entity,
    temperature: config.temperature,
    energy: config.energy,
    power: config.power,
    phase: config.phase,
    schedule: config.schedule,
    actual_curve: config.actual_curve,
    schedule_curve: config.schedule_curve,
    firings: config.firings,
  };
}
