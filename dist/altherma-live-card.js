/*
 * Altherma Live Card: a live drawing of a Daikin Altherma (ROTEX, Hoval Belaria...) heat pump
 * read by ESPAltherma 1.x, for Home Assistant dashboards.
 * https://github.com/ciberkids/altherma-live-card - MIT licence
 */
const CARD_VERSION = "1.0.3";

// The entity ids ESPAltherma 1.x gives each value ("sensor.espaltherma_" + the label in lower case,
// letters and digits only, spaces as "_"). Several labels exist for the same value depending on the
// definition file: the first that exists in Home Assistant is used. `entities:` in the card
// configuration overrides any of them.
const DEFAULT_ENTITIES = {
  outdoor: ["sensor.espaltherma_outdoor_air_temp_r1t", "sensor.espaltherma_outdoor_air_temp", "sensor.espaltherma_r1toutdoor_air_temp"],
  hp_out: ["sensor.espaltherma_leaving_water_temp_before_buh_r1t", "sensor.espaltherma_outlet_water_heat_exch_temp_r1t"],
  leaving: ["sensor.espaltherma_leaving_water_temp_after_buh_r2t", "sensor.espaltherma_outlet_water_buh_temp_r2t"],
  inlet: ["sensor.espaltherma_inlet_water_tempr4t", "sensor.espaltherma_inlet_temperaturer4t", "sensor.espaltherma_inlet_water_temp_r4t"],
  refrigerant: ["sensor.espaltherma_refrig_temp_liquid_side_r3t", "sensor.espaltherma_liquid_temperaturer3t"],
  tank: ["sensor.espaltherma_dhw_tank_temp_r5t", "sensor.espaltherma_dhw_temperaturer5t"],
  room: ["sensor.espaltherma_indoor_ambient_temp_r1t"],
  dhw_setpoint: ["sensor.espaltherma_dhw_setpoint"],
  lw_setpoint: ["sensor.espaltherma_lw_setpoint_main"],
  room_setpoint: ["sensor.espaltherma_rt_setpoint"],
  flow: ["sensor.espaltherma_flow_sensor_lmin"],
  pressure: ["sensor.espaltherma_water_pressure"],
  pump_signal: ["sensor.espaltherma_water_pump_signal_0max100stop"],
  compressor: ["sensor.espaltherma_inv_frequency_rps", "sensor.espaltherma_inv_frequency_1_rps"],
  current: ["sensor.espaltherma_inv_primary_current_a"],
  voltage: ["sensor.espaltherma_voltage_nphase_v"],
  discharge: ["sensor.espaltherma_discharge_pipe_temp"],
  mode: ["sensor.espaltherma_operation_mode"],
  defrost: ["binary_sensor.espaltherma_defrost_operation"],
  thermostat: ["binary_sensor.espaltherma_thermostat_onoff"],
  valve: ["binary_sensor.espaltherma_3way_valve_on_dhw_off_space", "binary_sensor.espaltherma_3way_valveondhw_offspace"],
  pump: ["binary_sensor.espaltherma_water_pump_operation"],
  buh1: ["binary_sensor.espaltherma_buh_step1"],
  buh2: ["binary_sensor.espaltherma_buh_step2"],
  booster: ["binary_sensor.espaltherma_bsh"],
  powerful: ["binary_sensor.espaltherma_powerful_dhw_operation_onoff"],
  error: ["sensor.espaltherma_error_code"],
  rssi: ["sensor.espaltherma_wifirssi"],
  ap: ["sensor.espaltherma_wifiap"],
  ip: ["sensor.espaltherma_ip"],
  uptime: ["sensor.espaltherma_uptime"],
  last_reset: ["sensor.espaltherma_lastreset"],
  last_crash: ["sensor.espaltherma_lastcrash"],
  timestamp: ["sensor.espaltherma_timestamp"],
};

const DEFAULTS = {
  tank_volume: 200, // litres
  shower_liters: 60, // litres of water at shower_temp for one shower
  shower_temp: 40,
  cold_water_temp: 10,
  hours: 24,
  show_history: true,
  show_diagnostics: true,
};

const STRINGS = {
  en: {
    title: "Heat pump", outdoor_unit: "Outdoor unit", indoor_unit: "Indoor unit", outside: "Outside",
    compressor: "Compressor", resting: "Resting", refrigerant: "Refrigerant", hp_out: "Heat pump out",
    leaving: "Leaving", return: "Return", flow: "Flow", hot_water: "Hot water", target: "target",
    showers: "showers", shower: "shower", no_shower: "too cold to shower", room: "Room",
    backup_heater: "Backup heater", booster: "Booster", valve_dhw: "to the tank", valve_space: "to the house", pump_speed: "Pump",
    heating: "Heating", cooling: "Cooling", dhw: "Hot water", defrost: "Defrost", standby: "Standby",
    online: "Online", offline: "Offline", ago: "ago", heat_out: "Heat out", power_in: "Power in",
    cop: "COP", delta_t: "ΔT", pressure: "Pressure", pump: "Pump", history: "Last {h} h",
    diagnostics: "Board", signal: "Signal", access_point: "Access point", ip: "IP", uptime: "Up",
    last_reset: "Last reset", last_crash: "Last crash", last_report: "Last report", error: "Error",
    estimate: "estimate", tank: "Tank", compressor_rps: "Compressor (rps)", legend_water: "Water temperature",
    no_data: "No history yet", now: "now",
  },
  it: {
    title: "Pompa di calore", outdoor_unit: "Unità esterna", indoor_unit: "Unità interna", outside: "Esterno",
    compressor: "Compressore", resting: "Fermo", refrigerant: "Refrigerante", hp_out: "Uscita PdC",
    leaving: "Mandata", return: "Ritorno", flow: "Portata", hot_water: "Acqua calda", target: "obiettivo",
    showers: "docce", shower: "doccia", no_shower: "troppo fredda per la doccia", room: "Stanza",
    backup_heater: "Resistenza", booster: "Booster", valve_dhw: "al serbatoio", valve_space: "alla casa", pump_speed: "Pompa",
    heating: "Riscaldamento", cooling: "Raffrescamento", dhw: "Acqua calda", defrost: "Sbrinamento", standby: "In attesa",
    online: "Online", offline: "Offline", ago: "fa", heat_out: "Calore", power_in: "Potenza", cop: "COP",
    delta_t: "ΔT", pressure: "Pressione", pump: "Pompa", history: "Ultime {h} h", diagnostics: "Scheda",
    signal: "Segnale", access_point: "Access point", ip: "IP", uptime: "Acceso da", last_reset: "Ultimo riavvio",
    last_crash: "Ultimo crash", last_report: "Ultimo invio", error: "Errore", estimate: "stima", tank: "Serbatoio",
    compressor_rps: "Compressore (rps)", legend_water: "Temperatura acqua", no_data: "Nessuno storico", now: "ora",
  },
  de: {
    title: "Wärmepumpe", outdoor_unit: "Aussengerät", indoor_unit: "Innengerät", outside: "Aussen",
    compressor: "Verdichter", resting: "Aus", refrigerant: "Kältemittel", hp_out: "WP-Austritt",
    leaving: "Vorlauf", return: "Rücklauf", flow: "Durchfluss", hot_water: "Warmwasser", target: "Soll",
    showers: "Duschen", shower: "Dusche", no_shower: "zu kalt zum Duschen", room: "Raum",
    backup_heater: "Heizstab", booster: "Booster", valve_dhw: "zum Speicher", valve_space: "zum Haus", pump_speed: "Pumpe",
    heating: "Heizen", cooling: "Kühlen", dhw: "Warmwasser", defrost: "Abtauen", standby: "Bereit",
    online: "Online", offline: "Offline", ago: "her", heat_out: "Wärme", power_in: "Leistung", cop: "COP",
    delta_t: "ΔT", pressure: "Druck", pump: "Pumpe", history: "Letzte {h} h", diagnostics: "Platine",
    signal: "Signal", access_point: "Access Point", ip: "IP", uptime: "Läuft seit", last_reset: "Letzter Neustart",
    last_crash: "Letzter Absturz", last_report: "Letzte Meldung", error: "Fehler", estimate: "Schätzung",
    tank: "Speicher", compressor_rps: "Verdichter (rps)", legend_water: "Wassertemperatur", no_data: "Noch keine Daten", now: "jetzt",
  },
};

const FORM_LABELS = {
  title: "Title", tank_volume: "Tank volume (L)", shower_liters: "Water for one shower (L)",
  shower_temp: "Shower temperature (°C)", cold_water_temp: "Cold water temperature (°C)",
  power_entity: "Your own power meter on the heat pump (optional)", hours: "History (hours)",
  show_history: "Show the history chart", show_diagnostics: "Show the board's health",
};

// Water temperature to colour: blue when cold, through teal and amber, to red when hot
const TEMP_STOPS = [
  [15, [61, 139, 253]],
  [27, [32, 201, 151]],
  [40, [255, 176, 32]],
  [55, [255, 77, 54]],
];

function tempColor(t) {
  if (t === null || t === undefined || Number.isNaN(t)) return "var(--disabled-text-color, #9e9e9e)";
  if (t <= TEMP_STOPS[0][0]) return rgb(TEMP_STOPS[0][1]);
  for (let i = 1; i < TEMP_STOPS.length; i++) {
    const [t1, c1] = TEMP_STOPS[i];
    const [t0, c0] = TEMP_STOPS[i - 1];
    if (t <= t1) {
      const f = (t - t0) / (t1 - t0);
      return rgb(c0.map((v, k) => Math.round(v + (c1[k] - v) * f)));
    }
  }
  return rgb(TEMP_STOPS[TEMP_STOPS.length - 1][1]);
}

function rgb(c) {
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

// Litres of water at the shower temperature the tank can give. Two bounds: a fully mixed tank
// (it cools as cold water comes in) gives V(Tt-Ts)/(Ts-Tc); a perfectly layered one, where the
// cold water stays below the hot, gives V(Tt-Tc)/(Ts-Tc). A real tank lies in between: take the mean.
function showerLitres(tank, cfg) {
  const ts = cfg.shower_temp;
  const tc = cfg.cold_water_temp;
  if (tank === null || tank <= ts || ts <= tc) return 0;
  const mixed = (cfg.tank_volume * (tank - ts)) / (ts - tc);
  const layered = (cfg.tank_volume * (tank - tc)) / (ts - tc);
  return (mixed + layered) / 2;
}

function fmt(v, digits = 1) {
  if (v === null || v === undefined || Number.isNaN(v)) return "–";
  return Number(v).toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function durationText(seconds) {
  if (seconds === null || seconds === undefined || Number.isNaN(seconds)) return "–";
  const s = Math.max(0, Math.round(seconds));
  if (s < 90) return `${s} s`;
  const m = Math.round(s / 60);
  if (m < 90) return `${m} min`;
  const h = Math.round(s / 3600);
  if (h < 48) return `${h} h`;
  return `${Math.round(s / 86400)} d`;
}

const STYLE = `
  :host { display: block; }
  ha-card { overflow: hidden; }
  .wrap { padding: 12px 14px 14px; }
  .top { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 4px; }
  .title { font-size: 1.15em; font-weight: 600; color: var(--primary-text-color); margin-right: auto; }
  .pill { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 999px;
    font-size: 0.82em; font-weight: 600; background: var(--secondary-background-color, rgba(127,127,127,.12));
    color: var(--primary-text-color); cursor: pointer; white-space: nowrap; }
  .pill .dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; }
  .pill.heat { color: #ff6a3d; } .pill.dhw { color: #e0539b; } .pill.cool { color: #3d8bfd; }
  .pill.defrost { color: #44b7e8; } .pill.idle { color: var(--secondary-text-color); }
  .pill.ok { color: var(--success-color, #43a047); } .pill.bad { color: var(--error-color, #db4437); }
  .pill.warn { color: var(--warning-color, #ffa600); }
  .pill ha-icon { --mdc-icon-size: 16px; }
  svg { display: block; width: 100%; height: auto; font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, sans-serif)); }
  .scene text { fill: var(--primary-text-color); }
  .muted { fill: var(--secondary-text-color) !important; }
  .box { fill: var(--secondary-background-color, rgba(127,127,127,.08)); stroke: var(--divider-color, rgba(127,127,127,.35)); stroke-width: 1.5; }
  .indoor { fill: none; stroke: var(--divider-color, rgba(127,127,127,.4)); stroke-width: 1.5; stroke-dasharray: 6 5; }
  .pipe { fill: none; stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; transition: stroke .8s, opacity .8s; }
  .pipe.off { opacity: .22; }
  .flow { fill: none; stroke: rgba(255,255,255,.75); stroke-width: 2.2; stroke-linecap: round; stroke-dasharray: 2 16;
    animation: flow var(--flow-dur, 2s) linear infinite; }
  .flow.off, .stopped .flow { animation-play-state: paused; opacity: 0; }
  .ref { fill: none; stroke-width: 5; stroke-linecap: round; opacity: .9; }
  @keyframes flow { to { stroke-dashoffset: -36; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes pulse { 50% { opacity: .35; } }
  .fan { transform-box: fill-box; transform-origin: center; animation: spin var(--fan-dur, 1s) linear infinite; }
  .fan.off { animation-play-state: paused; }
  .fan.defrost { opacity: .3; }
  .impeller { transform-box: fill-box; transform-origin: center; animation: spin 1.2s linear infinite; }
  .impeller.off { animation-play-state: paused; }
  .chip rect { fill: var(--card-background-color, var(--ha-card-background, #fff)); stroke: var(--divider-color, rgba(127,127,127,.35)); }
  .chip .lbl { font-size: 11px; fill: var(--secondary-text-color); }
  .chip .val { font-size: 16px; font-weight: 700; }
  .chip, .tap { cursor: pointer; }
  .heater { fill: none; stroke: var(--disabled-text-color, #999); stroke-width: 3; stroke-linejoin: round; transition: stroke .6s; }
  [data-heater="bsh"]:not(.on) { opacity: 0; }
  .heater.on { stroke: #ff7a1a; filter: drop-shadow(0 0 4px #ff7a1a); animation: pulse 1.6s ease-in-out infinite; }
  .snow { opacity: 0; transition: opacity .6s; } .snow.on { opacity: 1; }
  .big { font-size: 34px; font-weight: 700; }
  .mid { font-size: 15px; font-weight: 600; }
  .small { font-size: 11.5px; }
  /* Narrow cards (phones): the drawing is shown at about half size, so larger text, fewer labels */
  .compact .chip .val { font-size: 22px; }
  .compact .chip .lbl { font-size: 14px; }
  .compact .big { font-size: 46px; }
  .compact .mid { font-size: 21px; }
  .compact .small { font-size: 16px; }
  .compact .secondary { display: none; }
  .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 8px; margin-top: 10px; }
  .tile { background: var(--secondary-background-color, rgba(127,127,127,.08)); border-radius: 12px; padding: 8px 10px; cursor: pointer; }
  .tile .k { font-size: .78em; color: var(--secondary-text-color); display: flex; align-items: center; gap: 4px; }
  .tile .v { font-size: 1.25em; font-weight: 700; color: var(--primary-text-color); margin-top: 2px; white-space: nowrap; }
  .tile .u { font-size: .7em; font-weight: 500; color: var(--secondary-text-color); margin-left: 2px; }
  .tile ha-icon { --mdc-icon-size: 15px; }
  .section { margin-top: 14px; }
  .section-head { display: flex; align-items: center; gap: 12px; font-size: .9em; font-weight: 600; color: var(--primary-text-color); margin-bottom: 4px; flex-wrap: wrap; }
  .legend { display: flex; gap: 10px; flex-wrap: wrap; font-weight: 500; color: var(--secondary-text-color); font-size: .85em; }
  .legend span::before { content: ""; display: inline-block; width: 10px; height: 3px; border-radius: 2px; margin-right: 4px; vertical-align: middle; background: var(--c); }
  .chart text { fill: var(--secondary-text-color); font-size: 10px; }
  .chart .grid { stroke: var(--divider-color, rgba(127,127,127,.25)); stroke-width: 1; }
  .chart .line { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .diag { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: .82em; color: var(--secondary-text-color); }
  .diag b { color: var(--primary-text-color); font-weight: 600; }
  .diag .item { cursor: pointer; }
  .bars { display: inline-flex; align-items: flex-end; gap: 1.5px; height: 11px; margin-right: 3px; vertical-align: -1px; }
  .bars i { width: 3px; background: currentColor; opacity: .25; border-radius: 1px; }
  .bars i.on { opacity: 1; }
`;

// Rounded label + value box placed on the drawing
function chipSvg(id, x, y, w, label) {
  return `<g class="chip" data-chip="${id}" transform="translate(${x},${y})">
    <rect width="${w}" height="40" rx="9"></rect>
    <text class="lbl" x="10" y="15">${label}</text>
    <text class="val" x="10" y="33" data-v="${id}">–</text>
  </g>`;
}

class AlthermaLiveCard extends HTMLElement {
  static getStubConfig() {
    return { title: "" };
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "title", selector: { text: {} } },
        {
          type: "grid",
          name: "",
          schema: [
            { name: "tank_volume", selector: { number: { min: 50, max: 2000, step: 10, mode: "box", unit_of_measurement: "L" } } },
            { name: "shower_liters", selector: { number: { min: 10, max: 300, step: 5, mode: "box", unit_of_measurement: "L" } } },
            { name: "shower_temp", selector: { number: { min: 30, max: 50, step: 1, mode: "box", unit_of_measurement: "°C" } } },
            { name: "cold_water_temp", selector: { number: { min: 0, max: 25, step: 1, mode: "box", unit_of_measurement: "°C" } } },
          ],
        },
        { name: "power_entity", selector: { entity: { domain: "sensor" } } },
        { name: "hours", selector: { number: { min: 3, max: 168, step: 1, mode: "box", unit_of_measurement: "h" } } },
        { name: "show_history", selector: { boolean: {} } },
        { name: "show_diagnostics", selector: { boolean: {} } },
      ],
      computeLabel: (s) => FORM_LABELS[s.name] || s.name,
    };
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    this._config = { ...DEFAULTS, ...config };
    this._entityOverrides = config.entities || {};
    this._built = false;
    this._ids = null;
    this._history = null;
    this._historyAt = 0;
    if (this.shadowRoot) this.shadowRoot.innerHTML = "";
    if (this._hass) this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return this._config && this._config.show_history ? 12 : 8;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  connectedCallback() {
    this._tick = setInterval(() => this._updateAges(), 5000);
    if (!this._resize && window.ResizeObserver) {
      this._resize = new ResizeObserver((entries) => {
        const compact = entries[0].contentRect.width < 600;
        if (compact !== this._compact) {
          this._compact = compact;
          const wrap = this.shadowRoot && this.shadowRoot.querySelector(".wrap");
          if (wrap) wrap.classList.toggle("compact", compact);
          this._render();
        }
      });
    }
    if (this._resize) this._resize.observe(this);
  }

  disconnectedCallback() {
    clearInterval(this._tick);
    if (this._resize) this._resize.disconnect();
  }

  _t(key) {
    const lang = ((this._hass && (this._hass.locale?.language || this._hass.language)) || "en").slice(0, 2);
    return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key] || key;
  }

  // The entity id used for a value: the configured one, else the first default that exists
  _resolveIds() {
    const ids = {};
    for (const [key, candidates] of Object.entries(DEFAULT_ENTITIES)) {
      if (this._entityOverrides[key]) {
        ids[key] = this._entityOverrides[key];
        continue;
      }
      ids[key] = candidates.find((id) => this._hass.states[id]) || null;
    }
    if (this._config.power_entity) ids.power = this._config.power_entity;
    return ids;
  }

  _state(key) {
    const id = this._ids && this._ids[key];
    return id ? this._hass.states[id] : undefined;
  }

  _num(key) {
    const s = this._state(key);
    if (!s) return null;
    const v = parseFloat(s.state);
    return Number.isFinite(v) ? v : null;
  }

  _on(key) {
    const s = this._state(key);
    return !!s && s.state === "on";
  }

  _text(key) {
    const s = this._state(key);
    if (!s || s.state === "unavailable" || s.state === "unknown") return null;
    return String(s.state).trim();
  }

  _moreInfo(key) {
    const id = this._ids && this._ids[key];
    if (!id) return;
    const ev = new Event("hass-more-info", { bubbles: true, composed: true });
    ev.detail = { entityId: id };
    this.dispatchEvent(ev);
  }

  _build() {
    const t = (k) => this._t(k);
    const root = this.shadowRoot || this.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>${STYLE}</style>
      <ha-card>
        <div class="wrap">
          <div class="top">
            <div class="title" data-title></div>
            <span class="pill" data-pill="mode" data-tap="mode"><span class="dot"></span><span data-v="mode_txt"></span></span>
            <span class="pill idle" data-pill="comp" data-tap="compressor"><ha-icon icon="mdi:heat-pump-outline"></ha-icon><span data-v="comp_txt"></span></span>
            <span class="pill" data-pill="link" data-tap="timestamp"><span class="dot"></span><span data-v="link_txt"></span></span>
          </div>
          <svg class="scene" viewBox="0 0 830 500" role="img" aria-label="${t("title")}">
            <defs>
              <linearGradient id="tankfill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" data-stop="top" stop-color="#ff4d36"></stop>
                <stop offset="1" data-stop="bottom" stop-color="#ffb020"></stop>
              </linearGradient>
              <linearGradient id="legend" x1="0" y1="0" x2="1" y2="0">
                ${TEMP_STOPS.map(([tt, c]) => `<stop offset="${(tt - 15) / 40}" stop-color="${rgb(c)}"></stop>`).join("")}
              </linearGradient>
              <clipPath id="tankclip"><rect x="616" y="28" width="152" height="232" rx="54"></rect></clipPath>
            </defs>

            <!-- outdoor unit -->
            <text class="muted small secondary" x="22" y="164">${t("outdoor_unit")}</text>
            <rect class="box tap" data-tap="compressor" x="20" y="172" width="172" height="150" rx="16"></rect>
            <circle cx="78" cy="247" r="44" fill="none" stroke="var(--divider-color, rgba(127,127,127,.4))" stroke-width="2"></circle>
            <g class="fan off" data-fan>
              <circle cx="78" cy="247" r="46" fill="transparent" stroke="none"></circle>
              <path d="M78 247 C70 222 76 208 90 210 C98 220 92 236 78 247 Z" fill="#3d8bfd"></path>
              <path d="M78 247 C70 222 76 208 90 210 C98 220 92 236 78 247 Z" fill="#3d8bfd" transform="rotate(120 78 247)"></path>
              <path d="M78 247 C70 222 76 208 90 210 C98 220 92 236 78 247 Z" fill="#3d8bfd" transform="rotate(240 78 247)"></path>
              <circle cx="78" cy="247" r="7" fill="var(--card-background-color, #fff)" stroke="#3d8bfd" stroke-width="3"></circle>
            </g>
            <!-- defrost: the real fan stops too; a snowflake over the dimmed fan and a label -->
            <g class="snow" data-snow>
              <circle cx="78" cy="247" r="30" fill="var(--card-background-color, #fff)" opacity=".85"></circle>
              <g transform="translate(78 247)" stroke="#44b7e8" stroke-width="3" stroke-linecap="round" fill="none">
                ${[0, 60, 120].map((a) => `<g transform="rotate(${a})"><path d="M0 -22 V22"></path><path d="M-6 -16 L0 -11 L6 -16 M-6 16 L0 11 L6 16"></path></g>`).join("")}
              </g>
              <text x="78" y="306" text-anchor="middle" class="small" style="fill:#44b7e8;font-weight:700">${t("defrost")}</text>
            </g>
            <text class="muted small secondary" x="134" y="222">${t("compressor")}</text>
            <text class="mid" x="134" y="243" data-v="comp_big">–</text>
            <text class="muted small secondary" x="134" y="262" data-v="discharge">–</text>
            ${chipSvg("outdoor", 20, 106, 118, t("outside"))}

            <!-- refrigerant between the units -->
            <path class="ref" data-ref="gas" d="M192 222 H270"></path>
            <path class="ref" data-ref="liq" d="M270 280 H192"></path>
            <g class="secondary">${chipSvg("refrigerant", 150, 330, 112, t("refrigerant"))}</g>

            <!-- indoor unit -->
            <rect class="indoor" x="236" y="40" width="250" height="440" rx="20"></rect>
            <text class="muted small secondary" x="252" y="62">${t("indoor_unit")}</text>
            <rect class="box tap" data-tap="hp_out" x="270" y="196" width="44" height="108" rx="7"></rect>
            <path d="M278 206 l28 10 l-28 10 l28 10 l-28 10 l28 10 l-28 10 l28 10 l-28 10" fill="none" stroke="var(--secondary-text-color)" stroke-width="1.6" opacity=".7"></path>

            <!-- water: heat pump -> backup heater -> 3-way valve -->
            <path class="pipe" data-pipe="hp_out" d="M292 196 V146"></path>
            <path class="pipe" data-pipe="leaving" d="M292 114 V96 H534"></path>
            <path class="flow" data-flow="a" d="M292 196 V96 H534"></path>
            <path class="heater tap" data-heater="buh" data-tap="buh1" d="M280 146 l24 -5 l-24 -6 l24 -5 l-24 -6 l24 -5 l-12 -5"></path>
            <text class="muted small secondary" x="312" y="132" data-v="buh_txt">${t("backup_heater")}</text>
            ${chipSvg("hp_out", 318, 150, 120, t("hp_out"))}
            ${chipSvg("leaving", 330, 40, 126, t("leaving"))}

            <!-- 3-way valve -->
            <g class="tap" data-tap="valve" transform="translate(548 96)">
              <path d="M-14 -9 L0 0 L-14 9 Z M14 -9 L0 0 L14 9 Z M-9 14 L0 0 L9 14 Z" fill="var(--secondary-text-color)" data-valve-body></path>
              <circle r="4" fill="var(--card-background-color, #fff)" stroke="var(--secondary-text-color)" stroke-width="2"></circle>
            </g>
            <text class="muted small secondary" x="560" y="128" data-v="valve_txt"></text>

            <!-- hot water branch and tank -->
            <path class="pipe" data-pipe="dhw_in" d="M562 96 H616"></path>
            <rect class="tap" data-tap="tank" x="616" y="28" width="152" height="232" rx="54" fill="url(#tankfill)" opacity=".9"></rect>
            <rect x="616" y="28" width="152" height="232" rx="54" fill="none" stroke="var(--divider-color, rgba(127,127,127,.5))" stroke-width="2"></rect>
            <path class="pipe" data-pipe="coil" d="M616 96 H692 Q708 96 708 110 Q708 124 692 124 H646 Q630 124 630 138 Q630 152 646 152 H692 Q708 152 708 166 Q708 180 692 180 H768" stroke-width="5" clip-path="url(#tankclip)"></path>
            <path class="flow" data-flow="dhw" d="M562 96 H692 Q708 96 708 110 Q708 124 692 124 H646 Q630 124 630 138 Q630 152 646 152 H692 Q708 152 708 166 Q708 180 692 180 H806 V462 H626"></path>
            <path class="heater" data-heater="bsh" d="M742 206 v40" stroke-width="5" stroke-linecap="round"></path>
            <text x="692" y="52" text-anchor="middle" class="small secondary" fill="#fff" style="fill:#fff;font-weight:600">${t("hot_water")}</text>
            <text x="692" y="86" text-anchor="middle" class="big tap" data-tap="tank" data-v="tank" style="fill:#fff">–</text>
            <text x="692" y="210" text-anchor="middle" class="small" style="fill:#fff" data-v="tank_target"></text>
            <g class="tap" data-tap="tank" transform="translate(648 222)">
              <path d="M2 2h12a6 6 0 0 1 6 6v2h-24v-2a6 6 0 0 1 6 -6z M-2 14v3 M6 14v5 M14 14v3 M2 22v3 M10 22v4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"></path>
              <text x="28" y="20" class="mid" style="fill:#fff" data-v="showers">–</text>
            </g>

            <!-- space heating branch and house -->
            <path class="pipe" data-pipe="space_in" d="M548 110 V404 H628"></path>
            <path class="flow" data-flow="space" d="M548 110 V404 H780 Q792 404 792 414 Q792 424 780 424 H628 V462"></path>
            <path class="tap" data-tap="room" d="M612 334 L702 276 L792 334 V444 H612 Z" fill="var(--secondary-background-color, rgba(127,127,127,.08))" stroke="var(--divider-color, rgba(127,127,127,.5))" stroke-width="2"></path>
            <path class="pipe" data-pipe="floor" d="M628 404 H780 Q792 404 792 414 Q792 424 780 424 H628" stroke-width="5"></path>
            <text x="702" y="318" text-anchor="middle" class="muted small" data-v="room_lbl">${t("room")}</text>
            <text x="702" y="356" text-anchor="middle" class="big tap" data-tap="room" data-v="room">–</text>
            <text x="702" y="378" text-anchor="middle" class="muted small" data-v="room_target"></text>

            <!-- return to the heat pump -->
            <path class="pipe" data-pipe="dhw_out" d="M768 180 H806 V462 H628"></path>
            <path class="pipe" data-pipe="return" d="M628 462 H292 V304"></path>
            <path class="flow" data-flow="b" d="M628 462 H292 V304"></path>
            <g class="tap" data-tap="pump" transform="translate(410 462)">
              <circle r="15" fill="var(--card-background-color, #fff)" stroke="var(--secondary-text-color)" stroke-width="2"></circle>
              <g class="impeller off" data-impeller>
                <path d="M0 -10 L3 0 L0 10 L-3 0 Z M-10 0 L0 -3 L10 0 L0 3 Z" fill="var(--secondary-text-color)"></path>
              </g>
            </g>
            ${chipSvg("return", 330, 398, 108, t("return"))}
            ${chipSvg("flow", 252, 330, 0, t("flow"))}
            <text class="muted small" x="410" y="494" text-anchor="middle" data-v="pump_txt"></text>
            <g class="tap" data-tap="pressure" data-gauge transform="translate(466 418)">
              <circle r="15" fill="var(--card-background-color, #fff)" stroke="var(--secondary-text-color)" stroke-width="2"></circle>
              <path d="M-9 6 A11 11 0 1 1 9 6" fill="none" stroke="var(--divider-color, #999)" stroke-width="2"></path>
              <line x1="0" y1="0" x2="0" y2="-9" stroke="#ff4d36" stroke-width="2.4" stroke-linecap="round" data-needle></line>
              <text x="0" y="-22" text-anchor="middle" class="mid" data-v="pressure">–</text>
            </g>

            <!-- colour scale -->
            <g class="secondary">
            <text class="muted small" x="22" y="430">${t("legend_water")}</text>
            <rect x="22" y="438" width="170" height="7" rx="3.5" fill="url(#legend)"></rect>
            <text class="muted small" x="22" y="462">15°</text>
            <text class="muted small" x="100" y="462" text-anchor="middle">35°</text>
            <text class="muted small" x="192" y="462" text-anchor="end">55°</text>
            </g>
          </svg>

          <div class="tiles">
            <div class="tile" data-tap="flow"><div class="k"><ha-icon icon="mdi:fire"></ha-icon>${t("heat_out")}</div><div class="v"><span data-v="heat_kw">–</span><span class="u">kW</span></div></div>
            <div class="tile" data-tap="power_src"><div class="k"><ha-icon icon="mdi:flash"></ha-icon>${t("power_in")}</div><div class="v"><span data-v="elec_kw">–</span><span class="u">kW</span></div></div>
            <div class="tile" data-tap="compressor"><div class="k"><ha-icon icon="mdi:leaf"></ha-icon>${t("cop")}</div><div class="v"><span data-v="cop">–</span></div></div>
            <div class="tile" data-tap="leaving"><div class="k"><ha-icon icon="mdi:thermometer-lines"></ha-icon>${t("delta_t")}</div><div class="v"><span data-v="dt">–</span><span class="u">K</span></div></div>
            <div class="tile" data-tap="flow"><div class="k"><ha-icon icon="mdi:waves-arrow-right"></ha-icon>${t("flow")}</div><div class="v"><span data-v="flow_tile">–</span><span class="u">L/min</span></div></div>
            <div class="tile" data-tap="pressure" data-tile="pressure"><div class="k"><ha-icon icon="mdi:gauge"></ha-icon>${t("pressure")}</div><div class="v"><span data-v="pressure_tile">–</span><span class="u">bar</span></div></div>
            <div class="tile" data-tap="pump_signal" data-tile="pump"><div class="k"><ha-icon icon="mdi:pump"></ha-icon>${t("pump_speed")}</div><div class="v"><span data-v="pump_tile">–</span><span class="u">%</span></div></div>
          </div>

          <div class="section" data-section="history">
            <div class="section-head"><span data-v="history_title"></span>
              <div class="legend">
                <span style="--c:#ff7a45">${t("leaving")}</span>
                <span style="--c:#3d8bfd">${t("return")}</span>
                <span style="--c:#e0539b">${t("tank")}</span>
                <span style="--c:#8d99ae">${t("outside")}</span>
                <span style="--c:rgba(255,176,32,.55)">${t("compressor_rps")}</span>
              </div>
            </div>
            <svg class="chart" data-chart viewBox="0 0 800 190" preserveAspectRatio="none"></svg>
          </div>

          <div class="section" data-section="diag">
            <div class="diag">
              <span class="item" data-tap="rssi">${t("signal")} <b data-v="rssi">–</b></span>
              <span class="item" data-tap="ap">${t("access_point")} <b data-v="ap">–</b></span>
              <span class="item" data-tap="ip">${t("ip")} <b data-v="ip">–</b></span>
              <span class="item" data-tap="uptime">${t("uptime")} <b data-v="uptime">–</b></span>
              <span class="item" data-tap="last_reset">${t("last_reset")} <b data-v="last_reset">–</b></span>
              <span class="item" data-tap="last_crash">${t("last_crash")} <b data-v="last_crash">–</b></span>
            </div>
          </div>
        </div>
      </ha-card>`;
    root.querySelectorAll("[data-tap]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        const key = el.getAttribute("data-tap");
        this._moreInfo(key === "power_src" ? (this._ids.power ? "power" : "current") : key);
      });
    });
    root.querySelectorAll("[data-chip]").forEach((el) => {
      el.addEventListener("click", () => this._moreInfo(el.getAttribute("data-chip")));
    });
    this._el = (sel) => root.querySelector(sel);
    if (this._compact) root.querySelector(".wrap").classList.add("compact");
    this._built = true;
  }

  _set(key, text) {
    const el = this._el(`[data-v="${key}"]`);
    if (el && el.textContent !== text) el.textContent = text;
  }

  _chip(key, text, color) {
    this._set(key, text);
    const chip = this._el(`[data-chip="${key}"]`);
    if (!chip) return;
    const val = chip.querySelector(".val");
    const lbl = chip.querySelector(".lbl");
    if (color) val.style.fill = color;
    const compact = this._compact;
    chip.querySelector("rect").setAttribute("height", compact ? 50 : 40);
    lbl.setAttribute("y", compact ? 18 : 15);
    val.setAttribute("y", compact ? 42 : 33);
    // Fit the box to its text once it is drawn
    try {
      const w = Math.max(val.getComputedTextLength(), lbl.getComputedTextLength()) + 20;
      if (w > 20) chip.querySelector("rect").setAttribute("width", Math.ceil(w));
    } catch (e) {
      /* not rendered yet */
    }
  }

  _chipLabel(key, text) {
    const lbl = this._el(`[data-chip="${key}"] .lbl`);
    if (lbl && lbl.textContent !== text) lbl.textContent = text;
  }

  _pipe(key, temp, active) {
    const el = this._el(`[data-pipe="${key}"]`);
    if (!el) return;
    el.style.stroke = tempColor(temp);
    el.classList.toggle("off", !active);
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._built) this._build();
    // Cheap enough to redo each time, and picks up entities that appear later (another definition file)
    const ids = this._resolveIds();
    const idsChanged = JSON.stringify(ids) !== JSON.stringify(this._ids);
    this._ids = ids;
    if (idsChanged) this._historyAt = 0;
    const t = (k) => this._t(k);
    const cfg = this._config;
    this._el("[data-title]").textContent = cfg.title || t("title");

    const outdoor = this._num("outdoor");
    const hpOut = this._num("hp_out");
    const leaving = this._num("leaving") ?? hpOut;
    const inlet = this._num("inlet");
    const tank = this._num("tank");
    const room = this._num("room");
    const flow = this._num("flow");
    const freq = this._num("compressor");
    const current = this._num("current");
    const voltage = this._num("voltage");
    // 0 means the unit has no water pressure sensor (an Altherma LT has only the dial on the front)
    const pressureRaw = this._num("pressure");
    const pressure = pressureRaw !== null && pressureRaw > 0.05 ? pressureRaw : null;
    const pumpSignal = this._num("pump_signal");
    const pumpPct = pumpSignal !== null ? clamp(100 - pumpSignal, 0, 100) : null;
    const refrigerant = this._num("refrigerant");
    const discharge = this._num("discharge");
    const dhwSp = this._num("dhw_setpoint");
    const lwSp = this._num("lw_setpoint");
    const rtSp = this._num("room_setpoint");
    const valveDhw = this._on("valve");
    const defrost = this._on("defrost");
    const buh = this._on("buh1") || this._on("buh2");
    const booster = this._on("booster");
    const pumpOn = this._state("pump") ? this._on("pump") : (flow ?? 0) > 1;
    const flowing = pumpOn && (flow === null || flow > 0.5);
    const running = (freq ?? 0) > 0;

    // Header
    const mode = this._text("mode") || "";
    let modeCls = "idle";
    let modeTxt = t("standby");
    if (defrost) {
      modeCls = "defrost";
      modeTxt = t("defrost");
    } else if (running && valveDhw) {
      modeCls = "dhw";
      modeTxt = t("dhw");
    } else if (/cool/i.test(mode) && running) {
      modeCls = "cool";
      modeTxt = t("cooling");
    } else if (running || /heat/i.test(mode)) {
      modeCls = running ? "heat" : "idle";
      modeTxt = running ? t("heating") : t("standby");
    }
    const modePill = this._el('[data-pill="mode"]');
    modePill.className = `pill ${modeCls}`;
    this._set("mode_txt", modeTxt);
    const compPill = this._el('[data-pill="comp"]');
    compPill.className = `pill ${running ? "heat" : "idle"}`;
    this._set("comp_txt", running ? `${fmt(freq, 0)} rps` : t("resting"));
    this._updateAges();

    // Outdoor unit
    this._chip("outdoor", `${fmt(outdoor)}°`);
    const fan = this._el("[data-fan]");
    fan.classList.toggle("off", !running || defrost);
    fan.classList.toggle("defrost", defrost);
    fan.style.setProperty("--fan-dur", `${clamp(30 / Math.max(freq || 1, 1), 0.35, 3)}s`);
    this._el("[data-snow]").classList.toggle("on", defrost);
    this._set("comp_big", running ? `${fmt(freq, 0)} rps` : t("resting"));
    this._set("discharge", discharge !== null ? `↑ ${fmt(discharge, 0)}°` : "");
    this._el('[data-ref="gas"]').style.stroke = running ? "#b06cff" : "var(--disabled-text-color, #aaa)";
    this._el('[data-ref="liq"]').style.stroke = running ? "#7d8cff" : "var(--disabled-text-color, #aaa)";
    this._chip("refrigerant", `${fmt(refrigerant)}°`);

    // Water side
    this._pipe("hp_out", hpOut, true);
    this._pipe("leaving", leaving, true);
    this._chip("hp_out", `${fmt(hpOut)}°`, tempColor(hpOut));
    this._chipLabel("leaving", lwSp !== null && !valveDhw ? `${t("leaving")} · ${t("target")} ${fmt(lwSp)}°` : t("leaving"));
    this._chip("leaving", `${fmt(leaving)}°`, tempColor(leaving));
    this._el('[data-heater="buh"]').classList.toggle("on", buh);
    this._set("buh_txt", buh ? t("backup_heater") : "");
    this._set("valve_txt", valveDhw ? t("valve_dhw") : t("valve_space"));
    this._pipe("dhw_in", leaving, valveDhw);
    this._pipe("coil", valveDhw ? leaving : tank, valveDhw);
    this._pipe("dhw_out", inlet, valveDhw);
    this._pipe("space_in", leaving, !valveDhw);
    this._pipe("floor", leaving, !valveDhw);
    this._pipe("return", inlet, true);
    this._chip("return", `${fmt(inlet)}°`, tempColor(inlet));
    this._chip("flow", flow !== null ? `${fmt(flow)} L/min` : "–");
    this._el('[data-chip="flow"]').style.display = flow === null ? "none" : "";

    const flowDur = `${clamp(24 / Math.max(flow || 6, 1), 0.6, 5)}s`;
    for (const [key, active] of [["a", flowing], ["b", flowing], ["dhw", flowing && valveDhw], ["space", flowing && !valveDhw]]) {
      const el = this._el(`[data-flow="${key}"]`);
      el.classList.toggle("off", !active);
      el.style.setProperty("--flow-dur", flowDur);
    }
    this._el("[data-impeller]").classList.toggle("off", !pumpOn);
    this._set("pressure", pressure !== null ? `${fmt(pressure)} bar` : "");
    this._el("[data-gauge]").style.display = pressure === null ? "none" : "";
    const needle = this._el("[data-needle]");
    if (pressure !== null) needle.setAttribute("transform", `rotate(${clamp((pressure / 4) * 270 - 135, -135, 135)})`);

    // Tank
    this._set("tank", tank !== null ? `${fmt(tank)}°` : "–");
    this._set("tank_target", dhwSp !== null ? `${t("target")} ${fmt(dhwSp, 0)}°` : "");
    this._el('[data-stop="top"]').setAttribute("stop-color", tempColor(tank));
    this._el('[data-stop="bottom"]').setAttribute("stop-color", tempColor(tank !== null ? tank - 10 : null));
    this._el('[data-heater="bsh"]').classList.toggle("on", booster);
    const litres = showerLitres(tank, cfg);
    const showers = litres / cfg.shower_liters;
    this._set("showers", tank === null ? "–" : showers < 0.5 ? "0" : `≈ ${fmt(showers, showers < 10 ? 1 : 0)}`);
    const showerGroup = this._el('[data-v="showers"]').parentNode;
    showerGroup.querySelector("title")?.remove();
    const tip = document.createElementNS("http://www.w3.org/2000/svg", "title");
    tip.textContent = `${fmt(litres, 0)} L @ ${cfg.shower_temp}° (${t("estimate")}: ${cfg.tank_volume} L, ${cfg.shower_liters} L/${t("shower")}, ${cfg.cold_water_temp}° cold)`;
    showerGroup.appendChild(tip);

    // House
    let climate = null;
    if (room === null && cfg.climate_entity) climate = this._hass.states[cfg.climate_entity];
    const roomT = room ?? (climate ? parseFloat(climate.attributes.current_temperature) : null);
    this._set("room", roomT !== null && Number.isFinite(roomT) ? `${fmt(roomT)}°` : "–");
    this._set("room_target", rtSp !== null ? `${t("target")} ${fmt(rtSp)}°` : "");

    // Figures: heat from the water (flow x 4.186 kJ/kg/K x dT), power from the mains side of the inverter
    const dt = leaving !== null && inlet !== null ? leaving - inlet : null;
    const heatKw = flowing && flow !== null && dt !== null ? Math.max(0, (flow / 60) * 4.186 * dt) : flow !== null ? 0 : null;
    let elecKw = null;
    if (this._ids.power) {
      const p = this._hass.states[this._ids.power];
      const v = p ? parseFloat(p.state) : NaN;
      if (Number.isFinite(v)) elecKw = (p.attributes.unit_of_measurement || "W").toLowerCase() === "kw" ? v : v / 1000;
    } else if (current !== null && voltage !== null) {
      elecKw = (current * voltage) / 1000;
    }
    const cop = heatKw !== null && elecKw !== null && elecKw > 0.15 && heatKw > 0 ? heatKw / elecKw : null;
    this._set("heat_kw", heatKw === null ? "–" : fmt(heatKw, 2));
    this._set("elec_kw", elecKw === null ? "–" : `${this._ids.power ? "" : "≈"}${fmt(elecKw, 2)}`);
    this._set("cop", cop === null ? "–" : fmt(cop, 1));
    this._set("dt", dt === null ? "–" : fmt(dt, 1));
    this._set("flow_tile", flow === null ? "–" : fmt(flow, 1));
    this._set("pressure_tile", pressure === null ? "–" : fmt(pressure, 1));
    this._set("pump_tile", pumpPct === null ? "–" : fmt(pumpOn ? pumpPct : 0, 0));
    this._set("pump_txt", pumpPct !== null && pumpOn ? `${fmt(pumpPct, 0)} %` : "");
    // Six tiles: the pressure when the unit measures it, else the pump speed
    const showPump = pressure === null && pumpPct !== null;
    this._el('[data-tile="pressure"]').style.display = showPump ? "none" : "";
    this._el('[data-tile="pump"]').style.display = showPump ? "" : "none";

    // Diagnostics
    const diag = this._el('[data-section="diag"]');
    diag.style.display = cfg.show_diagnostics ? "" : "none";
    if (cfg.show_diagnostics) {
      const rssi = this._num("rssi");
      const apRaw = this._text("ap") || "";
      const bssid = apRaw.split(" ")[0].toUpperCase();
      const names = cfg.ap_names || {};
      const apName = Object.entries(names).find(([k]) => k.toUpperCase() === bssid);
      this._set("rssi", rssi === null ? "–" : `${fmt(rssi, 0)} dBm`);
      this._set("ap", apName ? `${apName[1]}${apRaw.includes(" ch ") ? " · ch " + apRaw.split(" ch ")[1] : ""}` : apRaw || "–");
      this._set("ip", this._text("ip") || "–");
      this._set("uptime", durationText(this._num("uptime")));
      this._set("last_reset", this._text("last_reset") || "–");
      this._set("last_crash", this._text("last_crash") || "–");
    }

    // History
    const hist = this._el('[data-section="history"]');
    hist.style.display = cfg.show_history ? "" : "none";
    this._set("history_title", t("history").replace("{h}", cfg.hours));
    if (cfg.show_history && Date.now() - this._historyAt > 5 * 60 * 1000) {
      this._historyAt = Date.now();
      this._loadHistory();
    }
  }

  // Board state in the header: online or not, signal, how long since the last values
  _updateAges() {
    if (!this._built || !this._hass || !this._ids) return;
    const ts = this._state("timestamp");
    const anyState = this._state("leaving") || this._state("tank") || this._state("outdoor");
    const unavailable = !anyState || anyState.state === "unavailable";
    let lastMs = null;
    if (ts && ts.state && !["unknown", "unavailable"].includes(ts.state)) lastMs = Date.parse(ts.state);
    if (!Number.isFinite(lastMs) && anyState) lastMs = Date.parse(anyState.last_updated);
    const age = Number.isFinite(lastMs) ? (Date.now() - lastMs) / 1000 : null;
    const stale = age !== null && age > 180;
    const pill = this._el('[data-pill="link"]');
    const rssi = this._num("rssi");
    pill.className = `pill ${unavailable ? "bad" : stale ? "warn" : "ok"}`;
    const bars = rssi === null ? 0 : rssi > -60 ? 4 : rssi > -70 ? 3 : rssi > -80 ? 2 : rssi > -88 ? 1 : 0;
    const label = unavailable ? this._t("offline") : age !== null ? (age < 20 ? this._t("now") : `${durationText(age)} ${this._t("ago")}`) : this._t("online");
    const html = `<span class="bars">${[4, 7, 10, 13].map((h, i) => `<i class="${i < bars ? "on" : ""}" style="height:${h * 0.85}px"></i>`).join("")}</span>${label}`;
    const target = this._el('[data-v="link_txt"]');
    if (target.innerHTML !== html) target.innerHTML = html;
    pill.querySelector(".dot").style.display = "none";
  }

  async _loadHistory() {
    const keys = ["leaving", "inlet", "tank", "outdoor", "compressor", "valve", "defrost"];
    const ids = keys.map((k) => this._ids[k]).filter(Boolean);
    if (!ids.length) return;
    const end = new Date();
    const start = new Date(end.getTime() - this._config.hours * 3600 * 1000);
    try {
      const data = await this._hass.callApi(
        "GET",
        `history/period/${start.toISOString()}?filter_entity_id=${ids.join(",")}&end_time=${end.toISOString()}&minimal_response&no_attributes`,
      );
      const series = {};
      for (const list of data) {
        if (!list.length) continue;
        const id = list[0].entity_id;
        const key = keys.find((k) => this._ids[k] === id);
        series[key] = list.map((s) => [Date.parse(s.last_changed || s.lu * 1000), s.state ?? s.s]);
      }
      this._history = { start: start.getTime(), end: end.getTime(), series };
      this._drawChart();
    } catch (e) {
      this._history = { error: String(e && e.message ? e.message : e) };
      this._drawChart();
    }
  }

  _drawChart() {
    const svg = this._el("[data-chart]");
    if (!svg || !this._history) return;
    const W = 800, H = 190, L = 30, R = 30, T = 8, B = 22;
    const h = this._history;
    if (h.error || !h.series) {
      svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle">${this._t("no_data")}</text>`;
      return;
    }
    const x = (ms) => L + ((ms - h.start) / (h.end - h.start)) * (W - L - R);
    // Impossible readings (line noise before the X10A was connected, a bad frame) would flatten the scale
    const sane = (key, v) => (key === "compressor" ? v >= 0 && v <= 250 : v >= -40 && v <= 95);
    const nums = (key) => (h.series[key] || []).map(([ms, v]) => [ms, parseFloat(v)]).filter(([ms, v]) => Number.isFinite(v) && sane(key, v));
    const temps = ["leaving", "inlet", "tank", "outdoor"].flatMap((k) => nums(k).map(([, v]) => v));
    if (!temps.length) {
      svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle">${this._t("no_data")}</text>`;
      return;
    }
    let lo = Math.floor(Math.min(...temps) / 5) * 5;
    let hi = Math.ceil(Math.max(...temps) / 5) * 5;
    if (hi - lo < 10) hi = lo + 10;
    const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    const comp = nums("compressor");
    const cmax = Math.max(60, ...comp.map(([, v]) => v));
    const yc = (v) => T + (1 - v / cmax) * (H - T - B);
    let out = "";
    // Hot water periods and defrosts as bands
    for (const [key, color] of [["valve", "rgba(224,83,155,.10)"], ["defrost", "rgba(68,183,232,.22)"]]) {
      const s = h.series[key] || [];
      for (let i = 0; i < s.length; i++) {
        if (s[i][1] !== "on") continue;
        const a = Math.max(s[i][0], h.start);
        const b = i + 1 < s.length ? s[i + 1][0] : h.end;
        if (b <= h.start) continue;
        out += `<rect x="${x(a).toFixed(1)}" y="${T}" width="${Math.max(1, x(b) - x(a)).toFixed(1)}" height="${H - T - B}" fill="${color}"></rect>`;
      }
    }
    for (let v = lo; v <= hi; v += hi - lo > 30 ? 10 : 5) {
      out += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"></line><text x="${L - 4}" y="${(y(v) + 3).toFixed(1)}" text-anchor="end">${v}°</text>`;
    }
    out += `<text x="${W - R + 4}" y="${T + 8}">${Math.round(cmax)}</text><text x="${W - R + 4}" y="${H - B}">0</text>`;
    const span = h.end - h.start;
    const step = span > 36 * 3600e3 ? 12 : span > 12 * 3600e3 ? 4 : span > 4 * 3600e3 ? 1 : 0.5;
    const first = new Date(h.start);
    first.setMinutes(0, 0, 0);
    for (let ms = first.getTime(); ms <= h.end; ms += step * 3600e3) {
      if (ms < h.start) continue;
      const d = new Date(ms);
      if (step >= 1 && d.getHours() % step !== 0) continue;
      out += `<text x="${x(ms).toFixed(1)}" y="${H - 6}" text-anchor="middle">${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}</text>`;
    }
    // Step lines: a value holds until the next one
    const path = (pts, fy) => {
      let d = "";
      let last = null;
      for (const [ms, v] of pts) {
        const px = x(Math.max(ms, h.start));
        d += last === null ? `M${px.toFixed(1)} ${fy(v).toFixed(1)}` : `H${px.toFixed(1)} V${fy(v).toFixed(1)}`;
        last = v;
      }
      if (last !== null) d += `H${x(h.end).toFixed(1)}`;
      return d;
    };
    if (comp.length) {
      const d = path(comp, yc);
      out += `<path d="${d} V${yc(0)} H${x(Math.max(comp[0][0], h.start)).toFixed(1)} Z" fill="rgba(255,176,32,.10)" stroke="rgba(255,176,32,.45)" stroke-width="1"></path>`;
    }
    for (const [key, color] of [["outdoor", "#8d99ae"], ["tank", "#e0539b"], ["inlet", "#3d8bfd"], ["leaving", "#ff7a45"]]) {
      const pts = nums(key);
      if (pts.length) out += `<path class="line" d="${path(pts, y)}" stroke="${color}"></path>`;
    }
    svg.innerHTML = out;
  }
}

customElements.define("altherma-live-card", AlthermaLiveCard);
window.customCards = window.customCards || [];
window.customCards.push({
  type: "altherma-live-card",
  name: "Altherma Live Card",
  description: "Live drawing of a Daikin Altherma heat pump read by ESPAltherma: water circuit, hot water tank with showers left, COP and history.",
  preview: true,
  documentationURL: "https://github.com/ciberkids/altherma-live-card",
});
console.info(`%c ALTHERMA-LIVE-CARD %c ${CARD_VERSION} `, "color:#fff;background:#ff7a45;font-weight:700", "color:#ff7a45;background:transparent");
