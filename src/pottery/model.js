// Data model and firing programme for ha-pottery-card. What neither a sensor nor the options give stays null or empty.

const LAYOUTS = new Set(["kiln", "schedule", "energy"]);
const PHASES = new Set(["idle", "ramp", "hold", "cooling", "complete"]);
const TONES = { ramp: "firing", hold: "firing", cooling: "cooling", complete: "ready", idle: "idle" };

const num = (v) => {
  if (v == null || v === "" || typeof v === "boolean") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const rows = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []);
const numbers = (v) => (Array.isArray(v) ? v.map(num).filter((n) => n != null) : []);

const KILN = /(^|[^a-z])(kiln|pottery|poterie)([^a-z]|$)/;

// The temperature sensor of the kiln, found by its name.
export function findKiln(hass) {
  const states = hass?.states || {};
  return (
    Object.keys(states).find((id) => {
      if (!id.startsWith("sensor.") || states[id].attributes?.device_class !== "temperature") return false;
      const reg = hass.entities?.[id];
      if (reg?.hidden || reg?.hidden_by || reg?.entity_category) return false;
      return KILN.test(`${id} ${states[id].attributes?.friendly_name || ""}`.toLowerCase());
    }) || null
  );
}

export function kilnData(hass, config = {}) {
  const stateOf = (id) => (id ? hass?.states?.[id] : null);
  const sensor = stateOf(config.temperature_entity);
  const temp = config.temperature_entity ? num(sensor?.state) : num(config.temperature);
  const energy = config.energy_entity ? num(stateOf(config.energy_entity)?.state) : num(config.energy);
  const given = String(stateOf(config.phase_entity)?.state ?? config.phase ?? "").toLowerCase();
  // Without its phase, a hot kiln is taken as firing.
  const tempUnit = sensor?.attributes?.unit_of_measurement || hass?.config?.unit_system?.temperature || "°C";
  const phase = PHASES.has(given) ? given : temp != null && toCelsius(temp, tempUnit) > 150 ? "ramp" : "idle";
  return {
    temp,
    temperatureEntity: config.temperature_entity || null,
    tempUnit,
    targetTemp: num(config.target_temp),
    cone: config.cone || "",
    phase,
    tone: TONES[phase],
    energy,
    costPerKwh: num(config.cost_per_kwh),
    schedule: rows(config.schedule),
    actualCurve: numbers(config.actual_curve),
    scheduleCurve: numbers(config.schedule_curve),
    firings: rows(config.firings),
  };
}

const toCelsius = (temp, unit) => (/F/i.test(unit) ? (temp - 32) / 1.8 : temp);

// The colour of the ware in the header, from 0 (cold) to 4: clay starts to glow at about 500 °C.
export function heatOf({ temp, tempUnit }) {
  const celsius = toCelsius(temp, tempUnit);
  return temp == null ? 0 : [500, 750, 950, 1150].filter((step) => celsius >= step).length;
}

export function normalizeConfig(config = {}) {
  return {
    ...config,
    layout: LAYOUTS.has(config.layout) ? config.layout : "kiln",
    illustration: config.illustration !== false,
    illustration_theme: config.illustration_theme === "day" || config.illustration_theme === "night" ? config.illustration_theme : "auto",
    animations: config.animations !== false,
    zoom: config.zoom !== false,
    title: config.title || "",
  };
}
