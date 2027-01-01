import { CardBase, esc } from "./base.js";
import { dayHistory } from "./history.js";
import { PT_ICONS, potteryScene, svgPath, zoomButton } from "./scene.js";
import { PT_CSS } from "./styles.js";
import { findKiln, heatOf, kilnData, normalizeConfig } from "./model.js";

// The points of the history of a sensor, drawn over their own span.
const curvePoints = (points, x, y) => {
  const from = points[0][0];
  const span = Math.max(1, points.at(-1)[0] - from);
  return points.map(([t, v]) => `${x((t - from) / span).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
};

export class PotteryCard extends CardBase {
  static prefix = "pt";
  static css = PT_CSS;

  static getStubConfig() {
    return { layout: "kiln", cone: "Cone 6", target_temp: 1220, temperature: 980, phase: "ramp", energy: 24.6 };
  }

  static getConfigElement() {
    return document.createElement("pottery-card-editor");
  }

  _normalize(config) {
    return normalizeConfig(config);
  }

  // The sensors of the options, or the temperature of the kiln found by its name.
  _kiln() {
    const cfg = this._config;
    if (cfg.temperature_entity || cfg.temperature != null) return cfg;
    return { ...cfg, temperature_entity: this._discover(findKiln) };
  }

  _watched() {
    const k = this._kiln();
    return [k.temperature_entity, k.energy_entity, k.phase_entity].filter(Boolean);
  }

  _cost(k, kwh) {
    if (k.costPerKwh == null || kwh == null) return "";
    const currency = this._hass?.config?.currency || "EUR";
    return (kwh * k.costPerKwh).toLocaleString(this._hass?.language || "en", { style: "currency", currency });
  }

  getCardSize() {
    return this.mini && !this.open ? 2 : 5;
  }

  // The readings of the last 24 hours, or the ones of the options, with the programme beside them when it is given.
  _curve(k) {
    const stored = k.temperatureEntity && this._visible ? dayHistory(this._hass, k.temperatureEntity, () => this._render()) : null;
    const actual = k.actualCurve.length ? k.actualCurve.map((v, i) => [i, v]) : (stored ?? []);
    if (actual.length < 2) return "";
    const plan = k.scheduleCurve.map((v, i) => [i, v]);
    const top = Math.max(100, k.targetTemp ?? 0, ...actual.map((v) => v[1]), ...k.scheduleCurve);
    const y = (v) => 74 - (v / top) * 62;
    // Written point by point, the readings stand on the steps of the programme.
    const share = k.actualCurve.length && plan.length > 1 ? Math.min(1, (actual.length - 1) / (plan.length - 1)) : 1;
    const line = curvePoints(actual, (x) => 6 + x * 448 * share, y);
    const [cx, cy] = line.split(" ").at(-1).split(",");
    return `<div class="tile">
      <div class="curve-head"><strong>${esc(this._t("firing_curve"))}</strong><span style="color:var(--muted)">${plan.length > 1 ? esc(this._t("actual_vs_schedule")) : ""}</span></div>
      <svg class="curve-svg" viewBox="0 0 460 82" aria-hidden="true">
        ${plan.length > 1 ? `<polyline points="${curvePoints(plan, (x) => 6 + x * 448, y)}" fill="none" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="4 3" stroke-linecap="round"/>` : ""}
        <polyline points="${line}" fill="none" stroke="var(--c)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${cx}" cy="${cy}" r="3.4" fill="var(--c)"/>
      </svg>
    </div>`;
  }

  _deg(v, k) {
    return v == null ? "—" : `${Math.round(v)} ${k.tempUnit}`;
  }

  _kilnBody(k) {
    const tile = (label, value, sub, style = "") => `<div class="tile"><div class="kpi-label">${esc(this._t(label))}</div><div class="kpi-val"${style}>${esc(value)}</div><div class="kpi-sub">${esc(sub) || "&nbsp;"}</div></div>`;
    const kpis = `<div class="kpis">
      ${tile("temperature", this._deg(k.temp, k), k.cone, ' style="color:var(--c)"')}
      ${tile("target", this._deg(k.targetTemp, k), this._t(`phase_${k.phase}`))}
      ${tile("energy", k.energy == null ? "—" : `${k.energy.toFixed(1)} kWh`, this._cost(k, k.energy))}
    </div>`;
    return `${kpis}${this._curve(k)}`;
  }

  _none() {
    return `<div class="empty">${esc(this._t("no_data"))}</div>`;
  }

  _scheduleBody(k) {
    if (!k.schedule.length) return this._none();
    return `<div class="list">${k.schedule
      .map(
        (s) => `<div class="tile">
          <div class="kv"><strong>${esc(this._t(`phase_${s.type}`))} · ${esc(this._deg(s.target, k))}</strong><span class="sbadge">${s.done ? esc(this._t("done")) : s.active ? esc(this._t("active")) : esc(this._t("pending"))}</span></div>
          <div class="kpi-sub">${esc([s.rate != null && `${s.rate} ${k.tempUnit}/h`, s.hold && `${s.hold} min ${this._t("hold_short")}`].filter(Boolean).join(" · "))}</div>
        </div>`,
      )
      .join("")}</div>`;
  }

  _energyBody(k) {
    if (!k.firings.length) return this._none();
    return `<div class="list">${k.firings
      .map(
        (f) => `<div class="tile">
          <div class="kv"><strong>${esc(f.name)}</strong><span class="sbadge">${f.kwh == null ? "—" : `${Number(f.kwh).toFixed(1)} kWh`}</span></div>
          <div class="kpi-sub">${esc([f.date, f.peak != null && this._deg(f.peak, k), this._cost(k, f.kwh)].filter(Boolean).join(" · "))}</div>
        </div>`,
      )
      .join("")}</div>`;
  }

  _render() {
    if (!this._config) return;
    const cfg = this._config;
    const hass = this._hass || { language: "en", states: {}, themes: { darkMode: false } };
    const dark = Boolean(hass.themes?.darkMode);
    const night = cfg.illustration_theme === "auto" ? dark : cfg.illustration_theme === "night";
    const k = kilnData(hass, this._kiln());

    const title = cfg.title || this._t("card_title");
    const temps = [k.temp == null ? null : Math.round(k.temp), k.targetTemp].filter((v) => v != null).join(" / ");
    const sub = [k.cone, temps && `${temps} ${k.tempUnit}`].filter(Boolean).join(" · ") || this._t("no_data");
    const pillTxt = this._t(`phase_${k.phase}`);

    const look = `banner${night ? " night" : ""}${cfg.illustration ? "" : " plain"} tone-${k.tone}`;
    const art = cfg.illustration ? `${potteryScene({ night, uid: this._uid, degrees: k.temp == null ? "" : `${Math.round(k.temp)}°`, heat: heatOf(k), phase: k.phase, animate: this._animate })}<div class="scrim"></div>` : "";
    const head = `<div class="head">
        <div class="badge">${svgPath(PT_ICONS.kiln)}</div>
        <div class="titles">
          <div class="trow"><span class="name">${esc(title)}</span><span class="pill"><span class="dot"></span>${esc(pillTxt)}</span></div>
          <div class="sub">${esc(sub)}</div>
        </div>
      </div>
      ${this.mini && cfg.zoom ? zoomButton(this.open, (key) => this._t(key)) : ""}`;

    let body = "";
    if (!this.mini || this.open) {
      const inner = cfg.layout === "schedule" ? this._scheduleBody(k) : cfg.layout === "energy" ? this._energyBody(k) : this._kilnBody(k);
      body = `<div class="body">${inner}</div>`;
    }

    this._fill(`${dark ? "dark" : ""} tone-${k.tone}`.trim(), { look, art, head, body });
  }
}
