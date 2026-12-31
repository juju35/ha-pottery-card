import { PT_ICONS, potteryScene, svgPath, zoomButton } from "./scene.js";
import { PT_CSS } from "./styles.js";
import { kilnData, normalizeConfig } from "./model.js";
import { STRINGS } from "./i18n/strings.js";

export const ptWords = (h) => STRINGS[h?.language] || STRINGS[h?.language?.split("-")[0]] || STRINGS.en;

const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

let uidSeq = 0;

export class PotteryCard extends HTMLElement {
  static getStubConfig() {
    return { layout: "kiln", cone: "Cone 6", target_temp: 1220, temperature: 980, phase: "ramp", energy: 24.6 };
  }

  static getConfigElement() {
    return document.createElement("pottery-card-editor");
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._uid = `pt${++uidSeq}`;
    this._content = null;
    this.open = false;
  }

  setConfig(config) {
    this._config = normalizeConfig(config);
    this._content = null;
    this._hassSig = null;
    this._kilnIds = null;
    if (this._config.zoom === false) this.open = false;
    this._render();
  }

  _kilnSources(h) {
    const cfg = this._config;
    const explicit = [cfg.temperature_entity, cfg.energy_entity, cfg.power_entity].filter(Boolean);
    if (explicit.length || cfg.temperature != null) return explicit;
    const now = Date.now();
    if (!this._kilnIds || this._kilnReg !== h?.entities || now - this._kilnAt >= 5000) {
      this._kilnReg = h?.entities;
      this._kilnAt = now;
      this._kilnIds = Object.keys(h?.states || {}).filter((id) => /(kiln|four|pottery)/i.test(id));
    }
    return this._kilnIds;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const ids = this._kilnSources(hass);
    const sig = [hass?.language, Boolean(hass?.themes?.darkMode), ...ids.map((id) => hass?.states?.[id])];
    if (this._hassSig && sig.length === this._hassSig.length && sig.every((v, i) => v === this._hassSig[i])) return;
    this._hassSig = sig;
    this._render();
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return this.mini && !this.open ? 2 : 5;
  }

  connectedCallback() {
    this._render();
  }

  disconnectedCallback() {
  }

  _fill(className, html) {
    const content = `${className}\n${html}`;
    if (content === this._content) return false;
    this._content = content;
    let card = this.shadowRoot.querySelector("ha-card");
    if (!card) {
      this.shadowRoot.innerHTML = `<style>${PT_CSS}</style><ha-card class="${className}">${html}</ha-card>`;
      card = this.shadowRoot.querySelector("ha-card");
      card.addEventListener("click", (ev) => {
        const zoom = ev.target.closest(".zoom");
        if (zoom) {
          ev.stopPropagation();
          this.open = !this.open;
          this._render();
          if (ev.detail === 0) this.shadowRoot.querySelector(".zoom")?.focus({ preventScroll: true });
        }
      });
      return true;
    }
    card.className = className;
    card.innerHTML = html;
    return true;
  }

  _t(key) {
    return ptWords(this._hass)[key] ?? STRINGS.en[key] ?? key;
  }

  _curveSvg(k) {
    const maxT = Math.max(k.targetTemp, ...k.actualCurve, ...k.scheduleCurve, 100);
    const pts = (arr, span) =>
      arr
        .map((v, i) => {
          const x = 6 + (i / Math.max(1, span - 1)) * 448;
          const y = 74 - (v / maxT) * 62;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ");
    const sch = pts(k.scheduleCurve, k.scheduleCurve.length);
    const act = pts(k.actualCurve, k.scheduleCurve.length);
    const last = act.split(" ").pop().split(",");
    return `<svg class="curve-svg" viewBox="0 0 460 82" aria-hidden="true">
      <polyline points="${sch}" fill="none" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="4 3" stroke-linecap="round"/>
      <polyline points="${act}" fill="none" stroke="var(--c)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${last[0]}" cy="${last[1]}" r="3.4" fill="var(--c)"/>
    </svg>`;
  }

  _kilnBody(k) {
    const kpis = `<div class="kpis">
      <div class="tile"><div class="kpi-label">${esc(this._t("temperature"))}</div><div class="kpi-val" style="color:var(--c)">${k.temp != null ? `${Math.round(k.temp)} °C` : "—"}</div><div class="kpi-sub">${esc(k.cone)}</div></div>
      <div class="tile"><div class="kpi-label">${esc(this._t("target"))}</div><div class="kpi-val">${k.targetTemp} °C</div><div class="kpi-sub">${esc(this._t(`phase_${k.phase}`))}</div></div>
      <div class="tile"><div class="kpi-label">${esc(this._t("energy"))}</div><div class="kpi-val">${k.energy.toFixed(1)} kWh</div><div class="kpi-sub">${(k.energy * k.costPerKwh).toFixed(2)} €</div></div>
    </div>`;
    const curve = `<div class="tile">
      <div class="curve-head"><strong>${esc(this._t("firing_curve"))}</strong><span style="color:var(--muted)">${esc(this._t("actual_vs_schedule"))}</span></div>
      ${this._curveSvg(k)}
    </div>`;
    return `${kpis}${curve}`;
  }

  _scheduleBody(k) {
    return `<div class="list">${k.schedule
      .map(
        (s) => `<div class="tile">
          <div class="kv"><strong>${esc(this._t(`phase_${s.type}`))} · ${s.target} °C</strong><span class="sbadge">${s.done ? esc(this._t("done")) : s.active ? esc(this._t("active")) : esc(this._t("pending"))}</span></div>
          <div class="kpi-sub">${s.rate} °C/h${s.hold ? ` · ${s.hold} min ${esc(this._t("hold_short"))}` : ""}</div>
        </div>`,
      )
      .join("")}</div>`;
  }

  _energyBody(k) {
    return `<div class="list">${k.firings
      .map(
        (f) => `<div class="tile">
          <div class="kv"><strong>${esc(f.name)}</strong><span class="sbadge">${Number(f.kwh).toFixed(1)} kWh</span></div>
          <div class="kpi-sub">${esc(f.date)} · ${f.peak} °C · ${(Number(f.kwh) * k.costPerKwh).toFixed(2)} €</div>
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
    const k = kilnData(hass, cfg);

    const title = cfg.title || this._t("card_title");
    const sub = `${k.cone}${k.temp != null ? ` · ${Math.round(k.temp)} / ${k.targetTemp} °C` : ` · ${k.targetTemp} °C`}`;
    const pillTxt = this._t(`phase_${k.phase}`);

    const header = `<header class="banner${night ? " night" : ""}${cfg.illustration ? "" : " plain"} tone-${k.tone}">
      ${cfg.illustration ? `${potteryScene({ layout: cfg.layout, night, tone: k.tone, animate: cfg.animations, uid: this._uid })}<div class="scrim"></div>` : ""}
      <div class="head">
        <div class="badge">${svgPath(PT_ICONS.kiln)}</div>
        <div class="titles">
          <div class="trow"><span class="name">${esc(title)}</span><span class="pill"><span class="dot"></span>${esc(pillTxt)}</span></div>
          <div class="sub">${esc(sub)}</div>
        </div>
      </div>
      ${this.mini && cfg.zoom ? zoomButton(this.open, (key) => this._t(key)) : ""}
    </header>`;

    let body = "";
    if (!this.mini || this.open) {
      const inner = cfg.layout === "schedule" ? this._scheduleBody(k) : cfg.layout === "energy" ? this._energyBody(k) : this._kilnBody(k);
      body = `<div class="body">${inner}</div>`;
    }

    this._fill(`${dark ? "dark" : ""} tone-${k.tone}`.trim(), `${header}${body}`);
  }
}
