/*!
 * Endless Roadtrip (endless-roadtrip)
 * @version 1.0.1
 * @author neural-tinker
 * @license MIT
 * Copyright (c) 2026 neural-tinker
 * Zero-helper standalone Home Assistant custom card packaged for HACS & HA Marketplace.
 */

const CARD_TAG = "endless-roadtrip";
const EDITOR_TAG = `${CARD_TAG}-editor`;
const CARD_TITLE = "Endless Roadtrip";
const CARD_VERSION = "1.0.1";
const CARD_DESCRIPTION =
  "Continuous first-person WebGL 2 POV Jeep roadtrip ambient screensaver with zero helpers.";
const CARD_PREFIX = "roadtrip";
const STORAGE_PREFIX = CARD_TAG.replace(/-/g, "_");
const ASSET_BASE_URL = `/local/cards/${CARD_TAG}/assets`;
const INLINE_ASSETS = Object.freeze({});
const USER_DATA_DEBOUNCE_MS = 500;
const TARGET_FPS = 30;
const FRAME_INTERVAL_MS = 1000 / TARGET_FPS;

const DEFAULT_CONFIG = Object.freeze({
  type: `custom:${CARD_TAG}`,
  card_id: null,
  title: "Endless Roadtrip",
  show_header: false,
  height_mode: "auto",
  card_height: 440,
  dpr_cap: 1.25,
  detail_level: "medium",
  cruise_speed: 1.0,
  biome_mode: "auto",
  time_mode: "cycle",
  weather_mode: "auto",
  weather_entity: "",
  traffic_density: 1.0,
  camera_sway: 1.0,
  enable_look_around: true,
  enable_hero_events: true,
  jeep_color: "#4e5b31",
});

const CONFIGURABLE_KEYS = Object.freeze(
  Object.keys(DEFAULT_CONFIG).filter((key) => key !== "type" && key !== "card_id")
);

const JEEP_COLOR_PRESETS = Object.freeze([
  { label: "OD Olive (Army Default)", value: "#4e5b31" },
  { label: "Firecracker Red", value: "#b91c1c" },
  { label: "High Velocity Yellow", value: "#eab308" },
  { label: "Hydro Blue", value: "#0284c7" },
  { label: "Mojito! Green", value: "#4d7c0f" },
  { label: "Gobi Tan", value: "#a38f6d" },
  { label: "Bright White", value: "#e2e8f0" },
  { label: "Anvil / Black", value: "#27303a" },
]);

const EDITOR_SCHEMA = Object.freeze([
  {
    key: "title",
    label: "Card Title",
    type: "text",
    placeholder: "Endless Roadtrip",
  },
  {
    key: "show_header",
    label: "Show Title Overlay",
    type: "boolean",
  },
  {
    key: "jeep_color",
    label: "Jeep Paint Color (OD Olive Default)",
    type: "color",
    presets: JEEP_COLOR_PRESETS,
  },
  {
    key: "height_mode",
    label: "Card Height Mode",
    type: "select",
    options: [
      { value: "auto", label: "Auto (Full-Screen on Panel & Cast)" },
      { value: "fullscreen", label: "Always Full-Screen Height" },
      { value: "fixed", label: "Always Fixed Height" },
    ],
  },
  {
    key: "card_height",
    label: "Fixed Card Height",
    type: "range",
    min: 220,
    max: 860,
    step: 20,
    unit: "px",
  },
  {
    key: "dpr_cap",
    label: "Resolution DPR Cap",
    type: "range",
    min: 1.0,
    max: 1.5,
    step: 0.05,
    unit: "x",
  },
  {
    key: "detail_level",
    label: "Scenery Detail Level",
    type: "select",
    options: [
      { value: "low", label: "Low (Nest Hub / Saver)" },
      { value: "medium", label: "Medium (Balanced)" },
      { value: "high", label: "High (Dense Props)" },
    ],
  },
  {
    key: "cruise_speed",
    label: "Cruise Speed",
    type: "range",
    min: 0.5,
    max: 2.0,
    step: 0.1,
    unit: "x",
  },
  {
    key: "biome_mode",
    label: "Biome Selection",
    type: "select",
    options: [
      { value: "auto", label: "Auto Roadtrip (Random Start, 3-5 min Cycle)" },
      { value: "forest", label: "Forest (Pines & Winding 2-Lane)" },
      { value: "country", label: "Country / Farmland (Barns & Turbines)" },
      { value: "tropics", label: "Tropics (Palms & Volcanic Ridges)" },
      { value: "coast", label: "Coast (Cliffs, Ocean & Lighthouses)" },
      { value: "urban", label: "Urban / Suburbs (Shops & Streetlights)" },
      { value: "city", label: "Big City (Skyscrapers & 6-Lane Interstate)" },
    ],
  },
  {
    key: "time_mode",
    label: "Time of Day",
    type: "select",
    options: [
      { value: "cycle", label: "Auto Cycle (~14.8m Day / ~1m Fast Night)" },
      { value: "ha_sun", label: "Sync with Home Assistant sun.sun" },
      { value: "dawn", label: "Dawn" },
      { value: "morning", label: "Morning" },
      { value: "midday", label: "Midday" },
      { value: "golden_hour", label: "Golden Hour" },
      { value: "dusk", label: "Dusk" },
      { value: "night", label: "Night" },
    ],
  },
  {
    key: "weather_mode",
    label: "Weather System",
    type: "select",
    options: [
      { value: "auto", label: "Auto Transitions (2-5 min Biome-Weighted)" },
      { value: "ha_weather", label: "Sync with HA Weather Entity" },
      { value: "clear", label: "Clear / Partly Cloudy" },
      { value: "fog", label: "Overcast / Heavy Mist & Fog" },
      { value: "light_rain", label: "Light Rain" },
      { value: "storm", label: "Heavy Downpour / Passing Storm" },
    ],
  },
  {
    key: "weather_entity",
    label: "Optional Weather Entity (for HA Sync)",
    type: "text",
    placeholder: "weather.home (optional)",
  },
  {
    key: "traffic_density",
    label: "Traffic Density",
    type: "range",
    min: 0.0,
    max: 2.0,
    step: 0.1,
    unit: "x",
  },
  {
    key: "camera_sway",
    label: "Suspension & Camera Motion",
    type: "range",
    min: 0.0,
    max: 2.0,
    step: 0.1,
    unit: "x",
  },
  {
    key: "enable_look_around",
    label: "Autonomous Mirror & Scenic Glances",
    type: "boolean",
  },
  {
    key: "enable_hero_events",
    label: "Hero Script Events (Police, Planes, Wildlife, Puddles)",
    type: "boolean",
  },
]);

/* -------------------------------------------------------------------------- */
/* Configuration, Storage & Cast-Safe Asset Helpers                           */
/* -------------------------------------------------------------------------- */

function deepClone(value) {
  if (value === null || typeof value !== "object") return value;
  if (typeof structuredClone === "function") {
    try {
      return structuredClone(value);
    } catch (_) {}
  }
  return JSON.parse(JSON.stringify(value));
}

function generateUniqueCardId() {
  return `${CARD_PREFIX}_${Math.random().toString(36).slice(2, 9)}`;
}

function getStorageKey(cardId) {
  return `${STORAGE_PREFIX}_${cardId || "default"}`;
}

function normalizeOverrideEnvelope(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }

  if (raw.overrides && typeof raw.overrides === "object" && !Array.isArray(raw.overrides)) {
    const cleanOverrides = {};
    for (const key of CONFIGURABLE_KEYS) {
      if (Object.prototype.hasOwnProperty.call(raw.overrides, key)) {
        cleanOverrides[key] = raw.overrides[key];
      }
    }
    if (Object.keys(cleanOverrides).length === 0) {
      return null;
    }
    let cleanBase = null;
    if (raw.base && typeof raw.base === "object" && !Array.isArray(raw.base)) {
      cleanBase = {};
      for (const key of CONFIGURABLE_KEYS) {
        if (Object.prototype.hasOwnProperty.call(raw.base, key)) {
          cleanBase[key] = raw.base[key];
        }
      }
    }
    const updatedAt = Number.isFinite(raw.updated_at) ? Number(raw.updated_at) : 0;
    return { overrides: cleanOverrides, base: cleanBase, updated_at: updatedAt };
  }

  const legacyOverrides = {};
  for (const key of CONFIGURABLE_KEYS) {
    if (Object.prototype.hasOwnProperty.call(raw, key)) {
      legacyOverrides[key] = raw[key];
    }
  }
  if (Object.keys(legacyOverrides).length === 0) {
    return null;
  }
  return { overrides: legacyOverrides, base: null, updated_at: 0 };
}

function readLocalConfigOverride(cardId) {
  try {
    const raw = window.localStorage.getItem(getStorageKey(cardId));
    if (!raw) return null;
    return normalizeOverrideEnvelope(JSON.parse(raw));
  } catch (_) {
    return null;
  }
}

function writeLocalConfigOverride(cardId, envelope) {
  try {
    const normalized = normalizeOverrideEnvelope(envelope);
    if (!normalized) {
      window.localStorage.removeItem(getStorageKey(cardId));
      return;
    }
    window.localStorage.setItem(getStorageKey(cardId), JSON.stringify(normalized));
  } catch (_) {}
}

function clearLocalConfigOverride(cardId) {
  try {
    window.localStorage.removeItem(getStorageKey(cardId));
  } catch (_) {}
}

async function readUserConfigOverride(hass, cardId) {
  if (!hass || typeof hass.callWS !== "function") {
    return null;
  }
  try {
    const res = await hass.callWS({
      type: "frontend/get_user_data",
      key: getStorageKey(cardId),
    });
    return normalizeOverrideEnvelope(res?.value ?? null);
  } catch (err) {
    console.debug(
      `[${CARD_TAG}] Per-user frontend/get_user_data unavailable:`,
      err?.message || err
    );
    return null;
  }
}

async function writeUserConfigOverride(hass, cardId, envelopeOrNull) {
  if (!hass || typeof hass.callWS !== "function") {
    return;
  }
  try {
    const normalized = normalizeOverrideEnvelope(envelopeOrNull);
    await hass.callWS({
      type: "frontend/set_user_data",
      key: getStorageKey(cardId),
      value: normalized,
    });
  } catch (err) {
    console.debug(
      `[${CARD_TAG}] Per-user frontend/set_user_data unavailable, retaining localStorage override:`,
      err?.message || err
    );
  }
}

function buildOverrideEnvelope(baseConfig, updatedConfig) {
  const overrides = {};
  const base = {};
  for (const key of CONFIGURABLE_KEYS) {
    const nextVal = updatedConfig[key] ?? DEFAULT_CONFIG[key];
    const baseVal = baseConfig[key] ?? DEFAULT_CONFIG[key];
    if (nextVal !== baseVal) {
      overrides[key] = nextVal;
      base[key] = baseVal;
    }
  }
  if (Object.keys(overrides).length === 0) {
    return null;
  }
  return {
    overrides,
    base,
    updated_at: Date.now(),
  };
}

function resolveEffectiveConfig(baseConfig, rawIncoming, envelope, skipOverrides = false) {
  if (skipOverrides || !envelope || !envelope.overrides) {
    return {
      config: deepClone(baseConfig),
      prunedEnvelope: envelope || null,
      wasPruned: false,
    };
  }

  const effective = deepClone(baseConfig);
  const nextOverrides = {};
  const nextBase = {};
  let wasPruned = false;

  for (const key of Object.keys(envelope.overrides)) {
    if (!CONFIGURABLE_KEYS.includes(key)) continue;
    const hasRecordedBase =
      envelope.base && Object.prototype.hasOwnProperty.call(envelope.base, key);
    const hasExplicitIncoming =
      rawIncoming && Object.prototype.hasOwnProperty.call(rawIncoming, key);
    if (hasRecordedBase && hasExplicitIncoming && rawIncoming[key] !== envelope.base[key]) {
      wasPruned = true;
      continue;
    }
    effective[key] = envelope.overrides[key];
    nextOverrides[key] = envelope.overrides[key];
    nextBase[key] = hasRecordedBase ? envelope.base[key] : baseConfig[key];
  }

  const prunedEnvelope =
    Object.keys(nextOverrides).length > 0
      ? {
          overrides: nextOverrides,
          base: nextBase,
          updated_at: envelope.updated_at || 0,
        }
      : null;

  return {
    config: effective,
    prunedEnvelope,
    wasPruned,
  };
}

function resolveAssetUrl(relativePath, hass = null) {
  const clean = String(relativePath || "").replace(/^\/+/, "");
  if (clean && Object.prototype.hasOwnProperty.call(INLINE_ASSETS, clean)) {
    return INLINE_ASSETS[clean];
  }
  try {
    if (
      typeof import.meta !== "undefined" &&
      import.meta.url &&
      /^https?:/i.test(import.meta.url) &&
      /\/(?:hacsfiles|local\/community|[a-z0-9_]+_static)\//i.test(import.meta.url)
    ) {
      const moduleDir = new URL("./", import.meta.url);
      return clean ? new URL(`assets/${clean}`, moduleDir).href : new URL("assets", moduleDir).href;
    }
  } catch (_) {}
  const canonicalPath = clean ? `${ASSET_BASE_URL}/${clean}` : ASSET_BASE_URL;
  if (hass && typeof hass.hassUrl === "function") {
    try {
      const resolved = hass.hassUrl(canonicalPath);
      if (typeof resolved === "string" && resolved.length > 0) return resolved;
    } catch (_) {}
  }
  if (typeof hass?.auth?.data?.hassUrl === "string" && hass.auth.data.hassUrl.length > 0) {
    try {
      return new URL(canonicalPath, hass.auth.data.hassUrl).href;
    } catch (_) {}
  }
  try {
    if (typeof import.meta !== "undefined" && import.meta.url && /^https?:/i.test(import.meta.url)) {
      return new URL(canonicalPath, import.meta.url).href;
    }
  } catch (_) {}
  return canonicalPath;
}

function parseHexRgb(hex, out, offset = 0) {
  const s = String(hex || "#4e5b31").trim();
  const m = /^#?([0-9a-f]{6})$/i.exec(s);
  if (!m) {
    out[offset] = 0.24;
    out[offset + 1] = 0.35;
    out[offset + 2] = 0.27;
    return;
  }
  const n = parseInt(m[1], 16);
  out[offset] = ((n >> 16) & 255) / 255;
  out[offset + 1] = ((n >> 8) & 255) / 255;
  out[offset + 2] = (n & 255) / 255;
}

/* -------------------------------------------------------------------------- */
/* Procedural Math, Noise, Matrices & Mesh Builder (abyssal-garden style)     */
/* -------------------------------------------------------------------------- */

const { sin, cos, sqrt, min, max, abs, floor, PI, pow, atan2, hypot, exp } = Math;
const TAU = PI * 2;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const sat = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const mix = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};

let _seed = 20261119;
const rseed = (s) => {
  _seed = (20261119 + Math.imul(s | 0, 7919)) | 0;
};
const rnd = () => {
  _seed = (_seed + 0x6d2b79f5) | 0;
  let t = Math.imul(_seed ^ (_seed >>> 15), 1 | _seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rr = (a, b) => a + (b - a) * rnd();

const ihash2 = (x, y) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const vnoise2 = (x, y) => {
  const ix = floor(x);
  const iy = floor(y);
  let fx = x - ix;
  let fy = y - iy;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  return mix(
    mix(ihash2(ix, iy), ihash2(ix + 1, iy), fx),
    mix(ihash2(ix, iy + 1), ihash2(ix + 1, iy + 1), fx),
    fy
  );
};

const fbm2 = (x, y, oct = 3) => {
  let a = 0.5;
  let s = 0;
  let norm = 0;
  for (let i = 0; i < oct; i++) {
    s += a * vnoise2(x, y);
    norm += a;
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 31.7;
    a *= 0.5;
  }
  return s / (norm || 1);
};

function mat4Identity(out) {
  out.fill(0);
  out[0] = out[5] = out[10] = out[15] = 1;
  return out;
}

function mat4Perspective(out, fovY, aspect, near, far) {
  const f = 1 / Math.tan(fovY * 0.5);
  const nf = 1 / (near - far);
  out.fill(0);
  out[0] = f / (aspect || 1);
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function mat4LookAt(out, ex, ey, ez, tx, ty, tz, ux, uy, uz) {
  let zx = ex - tx;
  let zy = ey - ty;
  let zz = ez - tz;
  let zl = hypot(zx, zy, zz) || 1;
  zx /= zl;
  zy /= zl;
  zz /= zl;

  let xx = uy * zz - uz * zy;
  let xy = uz * zx - ux * zz;
  let xz = ux * zy - uy * zx;
  let xl = hypot(xx, xy, xz) || 1;
  xx /= xl;
  xy /= xl;
  xz /= xl;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  out[0] = xx;
  out[1] = yx;
  out[2] = zx;
  out[3] = 0;
  out[4] = xy;
  out[5] = yy;
  out[6] = zy;
  out[7] = 0;
  out[8] = xz;
  out[9] = yz;
  out[10] = zz;
  out[11] = 0;
  out[12] = -(xx * ex + xy * ey + xz * ez);
  out[13] = -(yx * ex + yy * ey + yz * ez);
  out[14] = -(zx * ex + zy * ey + zz * ez);
  out[15] = 1;
  return out;
}

function mat4Mul(out, a, b) {
  const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
  const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
  const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
  const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
  for (let i = 0; i < 4; i++) {
    const b0 = b[i * 4], b1 = b[i * 4 + 1], b2 = b[i * 4 + 2], b3 = b[i * 4 + 3];
    out[i * 4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[i * 4 + 1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[i * 4 + 2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[i * 4 + 3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
  }
  return out;
}

/**
 * Load-time procedural mesh builder.
 * Vertex stride: 10 floats = [px, py, pz, nx, ny, nz, r, g, b, aux].
 */
class ProcMesh {
  constructor() {
    this.vData = [];
    this.iData = [];
  }

  v(x, y, z, nx, ny, nz, r, g, b, aux = 0) {
    const idx = this.vData.length / 10;
    this.vData.push(x, y, z, nx, ny, nz, r, g, b, aux);
    return idx;
  }

  tri(a, b, c) {
    this.iData.push(a, b, c);
  }

  quad(a, b, c, d) {
    this.iData.push(a, b, c, a, c, d);
  }

  faceQuad(p0, p1, p2, p3, col, aux = 0) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const nl = hypot(nx, ny, nz) || 1;
    nx /= nl;
    ny /= nl;
    nz /= nl;
    const a = this.v(p0[0], p0[1], p0[2], nx, ny, nz, col[0], col[1], col[2], aux);
    const b = this.v(p1[0], p1[1], p1[2], nx, ny, nz, col[0], col[1], col[2], aux);
    const c = this.v(p2[0], p2[1], p2[2], nx, ny, nz, col[0], col[1], col[2], aux);
    const d = this.v(p3[0], p3[1], p3[2], nx, ny, nz, col[0], col[1], col[2], aux);
    this.quad(a, b, c, d);
  }

  faceTri(p0, p1, p2, col, aux = 0) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const nl = hypot(nx, ny, nz) || 1;
    nx /= nl;
    ny /= nl;
    nz /= nl;
    const a = this.v(p0[0], p0[1], p0[2], nx, ny, nz, col[0], col[1], col[2], aux);
    const b = this.v(p1[0], p1[1], p1[2], nx, ny, nz, col[0], col[1], col[2], aux);
    const c = this.v(p2[0], p2[1], p2[2], nx, ny, nz, col[0], col[1], col[2], aux);
    this.tri(a, b, c);
  }

  box(cx, cy, cz, sx, sy, sz, col, aux = 0, bottomCap = false) {
    const x0 = cx - sx * 0.5, x1 = cx + sx * 0.5;
    const y0 = cy - sy * 0.5, y1 = cy + sy * 0.5;
    const z0 = cz - sz * 0.5, z1 = cz + sz * 0.5;
    // +Z, -Z, +X, -X, +Y
    this.faceQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col, aux);
    this.faceQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col, aux);
    this.faceQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col, aux);
    this.faceQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col, aux);
    this.faceQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col, aux);
    if (bottomCap) {
      this.faceQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col, aux);
    }
  }

  taperBox(cx, y0, cz, sx0, sz0, y1, sx1, sz1, col, aux = 0, ox1 = 0, oz1 = 0) {
    const a0 = [cx - sx0 * 0.5, y0, cz - sz0 * 0.5];
    const b0 = [cx + sx0 * 0.5, y0, cz - sz0 * 0.5];
    const c0 = [cx + sx0 * 0.5, y0, cz + sz0 * 0.5];
    const d0 = [cx - sx0 * 0.5, y0, cz + sz0 * 0.5];
    const a1 = [cx + ox1 - sx1 * 0.5, y1, cz + oz1 - sz1 * 0.5];
    const b1 = [cx + ox1 + sx1 * 0.5, y1, cz + oz1 - sz1 * 0.5];
    const c1 = [cx + ox1 + sx1 * 0.5, y1, cz + oz1 + sz1 * 0.5];
    const d1 = [cx + ox1 - sx1 * 0.5, y1, cz + oz1 + sz1 * 0.5];
    this.faceQuad(d0, c0, c1, d1, col, aux);
    this.faceQuad(b0, a0, a1, b1, col, aux);
    this.faceQuad(c0, b0, b1, c1, col, aux);
    this.faceQuad(a0, d0, d1, a1, col, aux);
    this.faceQuad(d1, c1, b1, a1, col, aux);
  }

  cyl(cx, y0, cz, r0, r1, h, segs, col, aux = 0, capTop = true) {
    const y1 = y0 + h;
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * TAU;
      const a1 = ((s + 1) / segs) * TAU;
      const c0 = cos(a0), s0 = sin(a0);
      const c1 = cos(a1), s1 = sin(a1);
      const p0 = [cx + c0 * r0, y0, cz + s0 * r0];
      const p1 = [cx + c1 * r0, y0, cz + s1 * r0];
      const p2 = [cx + c1 * r1, y1, cz + s1 * r1];
      const p3 = [cx + c0 * r1, y1, cz + s0 * r1];
      this.faceQuad(p1, p0, p3, p2, col, aux);
      if (capTop && r1 > 0.005) {
        this.faceTri([cx, y1, cz], p3, p2, col, aux);
      }
    }
  }

  cone(cx, y0, cz, r, h, segs, col, aux = 0) {
    const tip = [cx, y0 + h, cz];
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * TAU;
      const a1 = ((s + 1) / segs) * TAU;
      const p0 = [cx + cos(a0) * r, y0, cz + sin(a0) * r];
      const p1 = [cx + cos(a1) * r, y0, cz + sin(a1) * r];
      this.faceTri(p1, p0, tip, col, aux);
    }
  }

  blobSphere(cx, cy, cz, rx, ry, rz, segU, segV, col, aux = 0, jitter = 0, seed = 1) {
    const rings = [];
    for (let v = 0; v <= segV; v++) {
      const phi = (v / segV) * PI;
      const sp = sin(phi), cp = cos(phi);
      const ring = [];
      for (let u = 0; u < segU; u++) {
        const th = (u / segU) * TAU;
        let nx = sp * cos(th);
        let ny = cp;
        let nz = sp * sin(th);
        const n = jitter > 0 ? 1 + jitter * (vnoise2(nx * 2.5 + seed, nz * 2.5 + ny * 1.9) - 0.5) : 1;
        const shade = 0.88 + 0.16 * ny;
        ring.push(
          this.v(
            cx + nx * rx * n,
            cy + ny * ry * n,
            cz + nz * rz * n,
            nx,
            ny,
            nz,
            col[0] * shade,
            col[1] * shade,
            col[2] * shade,
            aux
          )
        );
      }
      rings.push(ring);
    }
    for (let v = 0; v < segV; v++) {
      for (let u = 0; u < segU; u++) {
        const u2 = (u + 1) % segU;
        this.quad(rings[v][u2], rings[v][u], rings[v + 1][u], rings[v + 1][u2]);
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Shared Visual Settings Editor (`<endless-roadtrip-editor>`)                */
/* -------------------------------------------------------------------------- */

class EndlessRoadtripEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = deepClone(DEFAULT_CONFIG);
    this._hass = null;
    this._rendered = false;
  }

  set hass(hass) {
    this._hass = hass;
    this._syncWeatherDatalist();
  }

  get hass() {
    return this._hass;
  }

  setConfig(config) {
    const incoming = deepClone(config || {});
    this._config = {
      ...deepClone(DEFAULT_CONFIG),
      ...incoming,
      type: `custom:${CARD_TAG}`,
      card_id: incoming.card_id || this._config.card_id || null,
    };
    if (!this._rendered) {
      this._buildDOM();
    }
    this._syncWeatherDatalist();
    this._syncControlsFromConfig();
  }

  _syncWeatherDatalist() {
    if (!this._rendered || !this._hass?.states) return;
    const list = this.shadowRoot.querySelector("#weather-entities-list");
    if (!list) return;
    const ids = Object.keys(this._hass.states).filter((k) => k.startsWith("weather."));
    list.innerHTML = "";
    for (const id of ids) {
      const opt = document.createElement("option");
      opt.value = id;
      list.appendChild(opt);
    }
  }

  _buildDOM() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          box-sizing: border-box;
          font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, Roboto, Noto, system-ui, -apple-system, sans-serif));
          color: var(--primary-text-color, #212121);
        }
        .editor-root {
          display: flex;
          flex-direction: column;
          gap: 13px;
          padding: 4px 0;
        }
        .control-row {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .control-row.inline {
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .control-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 12.5px;
          font-weight: 500;
          color: var(--primary-text-color, #212121);
        }
        .value-badge {
          font-variant-numeric: tabular-nums;
          font-size: 11.5px;
          font-weight: 600;
          padding: 2px 7px;
          border-radius: 999px;
          background: var(--secondary-background-color, rgba(3, 169, 244, 0.12));
          background: color-mix(in srgb, var(--primary-color, #03a9f4) 12%, transparent);
          color: var(--primary-text-color, #212121);
        }
        input[type="text"],
        select {
          width: 100%;
          box-sizing: border-box;
          padding: 7px 10px;
          border-radius: 8px;
          border: 1px solid var(--input-idle-line-color, var(--divider-color, rgba(0, 0, 0, 0.22)));
          background: var(--ha-card-background, var(--card-background-color, #ffffff));
          color: var(--primary-text-color, #212121);
          font-size: 12.5px;
          outline: none;
        }
        input[type="text"]:focus,
        select:focus {
          border-color: var(--primary-color, #03a9f4);
        }
        input[type="range"] {
          width: 100%;
          accent-color: var(--primary-color, #03a9f4);
          cursor: pointer;
        }
        .color-wrap {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }
        input[type="color"] {
          width: 38px;
          height: 28px;
          padding: 0;
          border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.22));
          border-radius: 6px;
          background: transparent;
          cursor: pointer;
          flex-shrink: 0;
        }
        .color-swatches {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
        }
        .color-swatch {
          appearance: none;
          width: 22px;
          height: 22px;
          padding: 0;
          border-radius: 50%;
          border: 2px solid var(--divider-color, rgba(0, 0, 0, 0.24));
          cursor: pointer;
          transition: transform 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
        }
        .color-swatch:hover {
          transform: scale(1.12);
          border-color: var(--primary-text-color, #212121);
        }
        .color-swatch[data-selected="true"] {
          border-color: var(--ha-card-background, var(--card-background-color, #ffffff));
          box-shadow: 0 0 0 2px var(--primary-color, #03a9f4);
          transform: scale(1.08);
        }
        input[type="checkbox"] {
          width: 18px;
          height: 18px;
          flex-shrink: 0;
          accent-color: var(--primary-color, #03a9f4);
          cursor: pointer;
        }
        .editor-footer {
          display: flex;
          justify-content: flex-end;
          padding-top: 10px;
          margin-top: 4px;
          border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        }
        .reset-btn {
          appearance: none;
          border: 1px solid var(--error-color, #db4437);
          border-color: color-mix(in srgb, var(--error-color, #db4437) 45%, transparent);
          background: rgba(219, 68, 55, 0.1);
          background: color-mix(in srgb, var(--error-color, #db4437) 10%, transparent);
          color: var(--error-color, #db4437);
          border-radius: 8px;
          padding: 7px 12px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.15s ease, border-color 0.15s ease;
        }
        .reset-btn:hover {
          background: rgba(219, 68, 55, 0.18);
          background: color-mix(in srgb, var(--error-color, #db4437) 18%, transparent);
        }
      </style>
      <datalist id="weather-entities-list"></datalist>
      <div class="editor-root" data-role="editor-controls"></div>
      <div class="editor-footer">
        <button type="button" class="reset-btn" data-role="reset-defaults">
          Reset to Defaults
        </button>
      </div>
    `;

    const container = this.shadowRoot.querySelector('[data-role="editor-controls"]');

    for (const field of EDITOR_SCHEMA) {
      const row = document.createElement("div");
      row.className = field.type === "boolean" ? "control-row inline" : "control-row";

      if (field.type === "boolean") {
        const label = document.createElement("label");
        label.className = "control-header";
        label.setAttribute("for", `ctrl-${field.key}`);
        label.textContent = field.label;

        const input = document.createElement("input");
        input.type = "checkbox";
        input.id = `ctrl-${field.key}`;
        input.dataset.key = field.key;
        input.addEventListener("change", () => {
          this._updateField(field.key, input.checked);
        });
        row.append(label, input);
      } else if (field.type === "range") {
        const header = document.createElement("div");
        header.className = "control-header";
        const label = document.createElement("label");
        label.setAttribute("for", `ctrl-${field.key}`);
        label.textContent = field.label;
        const badge = document.createElement("span");
        badge.className = "value-badge";
        badge.dataset.badgeFor = field.key;
        header.append(label, badge);

        const input = document.createElement("input");
        input.type = "range";
        input.id = `ctrl-${field.key}`;
        input.dataset.key = field.key;
        input.min = String(field.min ?? 0);
        input.max = String(field.max ?? 100);
        input.step = String(field.step ?? 1);
        input.addEventListener("input", () => {
          const numericVal = Number(input.value);
          badge.textContent = `${numericVal}${field.unit || ""}`;
          this._updateField(field.key, numericVal);
        });
        row.append(header, input);
      } else if (field.type === "select") {
        const header = document.createElement("div");
        header.className = "control-header";
        const label = document.createElement("label");
        label.setAttribute("for", `ctrl-${field.key}`);
        label.textContent = field.label;
        header.append(label);

        const select = document.createElement("select");
        select.id = `ctrl-${field.key}`;
        select.dataset.key = field.key;
        for (const opt of field.options || []) {
          const optionEl = document.createElement("option");
          optionEl.value = opt.value;
          optionEl.textContent = opt.label;
          select.appendChild(optionEl);
        }
        select.addEventListener("change", () => {
          this._updateField(field.key, select.value);
        });
        row.append(header, select);
      } else if (field.type === "color") {
        const header = document.createElement("div");
        header.className = "control-header";
        const label = document.createElement("label");
        label.setAttribute("for", `ctrl-${field.key}`);
        label.textContent = field.label;
        const badge = document.createElement("span");
        badge.className = "value-badge";
        badge.dataset.badgeFor = field.key;
        header.append(label, badge);

        const colorWrap = document.createElement("div");
        colorWrap.className = "color-wrap";
        const input = document.createElement("input");
        input.type = "color";
        input.id = `ctrl-${field.key}`;
        input.dataset.key = field.key;
        input.title = "Custom Paint Color";

        const swatchesWrap = document.createElement("div");
        swatchesWrap.className = "color-swatches";
        swatchesWrap.dataset.swatchesFor = field.key;

        const syncSwatches = (hexVal) => {
          const norm = String(hexVal || "").toLowerCase();
          for (const btn of swatchesWrap.querySelectorAll(".color-swatch")) {
            btn.dataset.selected = String(btn.dataset.swatchValue === norm);
          }
        };

        for (const preset of field.presets || []) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "color-swatch";
          btn.style.backgroundColor = preset.value;
          btn.dataset.swatchValue = preset.value.toLowerCase();
          btn.title = preset.label;
          btn.setAttribute("aria-label", preset.label);
          btn.addEventListener("click", () => {
            input.value = preset.value;
            badge.textContent = preset.value;
            syncSwatches(preset.value);
            this._updateField(field.key, preset.value);
          });
          swatchesWrap.appendChild(btn);
        }

        input.addEventListener("input", () => {
          badge.textContent = input.value;
          syncSwatches(input.value);
          this._updateField(field.key, input.value);
        });
        colorWrap.append(input, swatchesWrap);
        row.append(header, colorWrap);
      } else {
        const header = document.createElement("div");
        header.className = "control-header";
        const label = document.createElement("label");
        label.setAttribute("for", `ctrl-${field.key}`);
        label.textContent = field.label;
        header.append(label);

        const input = document.createElement("input");
        input.type = "text";
        input.id = `ctrl-${field.key}`;
        input.dataset.key = field.key;
        input.placeholder = field.placeholder || "";
        if (field.key === "weather_entity") {
          input.setAttribute("list", "weather-entities-list");
        }
        input.addEventListener("input", () => {
          this._updateField(field.key, input.value);
        });
        row.append(header, input);
      }
      container.appendChild(row);
    }

    const resetBtn = this.shadowRoot.querySelector('[data-role="reset-defaults"]');
    resetBtn.addEventListener("click", () => {
      this._resetToDefaults();
    });
    this._rendered = true;
  }

  _syncControlsFromConfig() {
    if (!this._rendered) return;
    for (const field of EDITOR_SCHEMA) {
      const control = this.shadowRoot.querySelector(`[data-key="${field.key}"]`);
      if (!control) continue;
      const val = this._config[field.key] ?? DEFAULT_CONFIG[field.key];
      if (field.type === "boolean") {
        control.checked = Boolean(val);
      } else if (this.shadowRoot.activeElement !== control) {
        control.value = String(val ?? "");
      }
      const badge = this.shadowRoot.querySelector(`[data-badge-for="${field.key}"]`);
      if (badge) {
        badge.textContent =
          field.type === "range" ? `${val}${field.unit || ""}` : String(val ?? "");
      }
      if (field.type === "color") {
        const norm = String(val ?? "").toLowerCase();
        const swatchesWrap = this.shadowRoot.querySelector(`[data-swatchesFor="${field.key}"], [data-swatches-for="${field.key}"]`);
        if (swatchesWrap) {
          for (const btn of swatchesWrap.querySelectorAll(".color-swatch")) {
            btn.dataset.selected = String(btn.dataset.swatchValue === norm);
          }
        }
      }
    }
  }

  _updateField(key, value) {
    const nextConfig = {
      ...deepClone(this._config),
      [key]: value,
      type: `custom:${CARD_TAG}`,
    };
    this._config = nextConfig;
    this._emitConfigChanged(nextConfig);
  }

  _resetToDefaults() {
    const isLiveDrawer = this.dataset.role === "live-editor";
    const preservedCardId =
      this._config?.card_id || (isLiveDrawer ? "default" : generateUniqueCardId());
    const resetConfig = {
      ...deepClone(DEFAULT_CONFIG),
      type: `custom:${CARD_TAG}`,
      card_id: preservedCardId,
    };
    this._config = resetConfig;
    this._syncControlsFromConfig();
    this._emitConfigChanged(resetConfig);
  }

  _emitConfigChanged(updatedConfig) {
    const nextConfig = deepClone(updatedConfig);
    const isLiveDrawer = this.dataset.role === "live-editor";
    if (!isLiveDrawer) {
      if (!nextConfig.card_id || nextConfig.card_id === "default") {
        nextConfig.card_id = generateUniqueCardId();
        this._config.card_id = nextConfig.card_id;
      }
      clearLocalConfigOverride("default");
      clearLocalConfigOverride(nextConfig.card_id);
      void writeUserConfigOverride(this._hass, "default", null);
      void writeUserConfigOverride(this._hass, nextConfig.card_id, null);
    }
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: nextConfig },
        bubbles: true,
        composed: true,
      })
    );
  }
}

/* -------------------------------------------------------------------------- */
/* Load-Time Procedural Mesh Library (Zero External Assets)                   */
/* -------------------------------------------------------------------------- */

const MESH = Object.freeze({
  PINE_TREE: 0,
  OAK_TREE: 1,
  PALM_TREE: 2,
  FERN_BUSH: 3,
  BOULDER: 4,
  FENCE_SEG: 5,
  RED_BARN: 6,
  GRAIN_SILO: 7,
  TURBINE_TOWER: 8,
  TURBINE_ROTOR: 9,
  CLIFF_WALL: 10,
  SAILBOAT: 11,
  LIGHTHOUSE: 12,
  GUARDRAIL: 13,
  JERSEY_BARRIER: 14,
  STREETLIGHT: 15,
  UTILITY_POLE: 16,
  URBAN_SHOP: 17,
  BILLBOARD: 18,
  SKYSCRAPER: 19,
  HIGHWAY_GANTRY: 20,
  BRIDGE_TRUSS: 21,
  SEDAN: 22,
  HATCHBACK: 23,
  SUV: 24,
  PICKUP: 25,
  SEMI_TRUCK: 26,
  POLICE_CRUISER: 27,
  AIRLINER: 28,
  WILDLIFE: 29,
  GROUND_QUAD: 30,
  BILLBOARD_QUAD: 31,
  LIGHT_CONE: 32,
  JEEP_HOOD: 33,
  JEEP_CABIN: 34,
  JEEP_WHEEL: 35,
  JEEP_WIPER: 36,
  MIRROR_REAR: 37,
  MIRROR_SIDE: 38,
  COUNT: 39,
});

function addWheels(m, wx, wy, zFront, zRear, r, thick) {
  const tire = [0.11, 0.11, 0.12];
  const rim = [0.56, 0.58, 0.62];
  for (const sx of [-1, 1]) {
    for (const wz of [zFront, zRear]) {
      m.box(sx * wx, wy, wz, thick, r * 1.85, r * 1.85, tire, 0, true);
      m.box(sx * (wx + sx * 0.02), wy, wz, thick * 0.4, r * 1.05, r * 1.05, rim, 0, false);
    }
  }
}

function addVehicleLights(m, halfW, yLight, zFront, zRear) {
  const hl = [1.0, 0.97, 0.86];
  const tl = [0.96, 0.12, 0.12];
  // Front headlights (-Z is forward in vehicle local space)
  m.box(-halfW * 0.68, yLight, zFront - 0.03, halfW * 0.34, 0.16, 0.08, hl, 6);
  m.box(halfW * 0.68, yLight, zFront - 0.03, halfW * 0.34, 0.16, 0.08, hl, 6);
  // Rear taillights (+Z is rear)
  m.box(-halfW * 0.68, yLight + 0.03, zRear + 0.03, halfW * 0.38, 0.17, 0.08, tl, 7);
  m.box(halfW * 0.68, yLight + 0.03, zRear + 0.03, halfW * 0.38, 0.17, 0.08, tl, 7);
}

function buildMeshAtlas(gl) {
  const builders = new Array(MESH.COUNT);
  for (let i = 0; i < MESH.COUNT; i++) builders[i] = new ProcMesh();
  rseed(42);

  // 0. Pine Tree
  {
    const m = builders[MESH.PINE_TREE];
    m.cyl(0, 0, 0, 0.28, 0.18, 2.2, 6, [0.34, 0.22, 0.13], 0, false);
    m.cone(0, 1.5, 0, 1.85, 3.2, 7, [0.13, 0.32, 0.17], 1);
    m.cone(0, 3.3, 0, 1.45, 2.8, 7, [0.16, 0.38, 0.2], 1);
    m.cone(0, 4.9, 0, 0.98, 2.3, 6, [0.2, 0.43, 0.22], 1);
  }

  // 1. Oak / Deciduous Tree
  {
    const m = builders[MESH.OAK_TREE];
    m.cyl(0, 0, 0, 0.34, 0.22, 2.7, 6, [0.36, 0.25, 0.15], 0, false);
    m.blobSphere(0, 4.1, 0, 2.1, 1.85, 2.0, 8, 6, [0.24, 0.48, 0.2], 1, 0.24, 3.1);
    m.blobSphere(-0.9, 3.5, 0.5, 1.3, 1.2, 1.3, 7, 5, [0.21, 0.43, 0.18], 1, 0.2, 7.4);
    m.blobSphere(0.95, 3.7, -0.4, 1.35, 1.25, 1.3, 7, 5, [0.28, 0.52, 0.22], 1, 0.2, 11.2);
  }

  // 2. Tropical Palm Tree
  {
    const m = builders[MESH.PALM_TREE];
    let px = 0, pz = 0;
    for (let s = 0; s < 6; s++) {
      const y0 = s * 1.15;
      const nx = sin(s * 0.24) * 0.28;
      const nz = cos(s * 0.19) * 0.08 - 0.08;
      m.taperBox(px, y0, pz, 0.36 - s * 0.03, 0.36 - s * 0.03, y0 + 1.18, 0.32 - s * 0.03, 0.32 - s * 0.03, [0.46, 0.36, 0.24], s > 2 ? 1 : 0, nx, nz);
      px += nx;
      pz += nz;
    }
    const topY = 6.85;
    for (let f = 0; f < 7; f++) {
      const a = (f / 7) * TAU;
      const dx = cos(a), dz = sin(a);
      const mid = [px + dx * 1.55, topY + 0.35, pz + dz * 1.55];
      const tip = [px + dx * 2.95, topY - 0.75, pz + dz * 2.95];
      const sx = -dz * 0.38, sz = dx * 0.38;
      m.faceTri([px, topY, pz], [mid[0] + sx, mid[1], mid[2] + sz], [mid[0] - sx, mid[1], mid[2] - sz], [0.18, 0.52, 0.2], 1);
      m.faceTri([mid[0] - sx, mid[1], mid[2] - sz], [mid[0] + sx, mid[1], mid[2] + sz], tip, [0.24, 0.58, 0.22], 1);
    }
  }

  // 3. Fern / Lush Bush
  {
    const m = builders[MESH.FERN_BUSH];
    for (let f = 0; f < 8; f++) {
      const a = (f / 8) * TAU + 0.2;
      const dx = cos(a), dz = sin(a);
      const sx = -dz * 0.26, sz = dx * 0.26;
      m.faceTri([0, 0.08, 0], [dx * 0.9 + sx, 0.72, dz * 0.9 + sz], [dx * 1.45, 0.32, dz * 1.45], [0.16, 0.48, 0.21], 1);
      m.faceTri([0, 0.08, 0], [dx * 1.45, 0.32, dz * 1.45], [dx * 0.9 - sx, 0.72, dz * 0.9 - sz], [0.2, 0.54, 0.24], 1);
    }
  }

  // 4. Mossy / Coastal Boulder
  {
    builders[MESH.BOULDER].blobSphere(0, 0.45, 0, 1.25, 0.85, 1.1, 7, 5, [0.44, 0.45, 0.43], 0, 0.36, 19.3);
  }

  // 5. Wooden Farm Fence Segment (along Z, 4m span)
  {
    const m = builders[MESH.FENCE_SEG];
    const wood = [0.52, 0.38, 0.24];
    m.box(0, 0.65, -2.0, 0.14, 1.3, 0.14, wood, 0);
    m.box(0, 0.98, 0, 0.08, 0.12, 4.05, wood, 0);
    m.box(0, 0.55, 0, 0.08, 0.12, 4.05, wood, 0);
  }

  // 6. Classic Red Barn
  {
    const m = builders[MESH.RED_BARN];
    const red = [0.64, 0.16, 0.14];
    const roof = [0.24, 0.25, 0.28];
    const trim = [0.9, 0.89, 0.85];
    m.box(0, 2.6, 0, 7.2, 5.2, 9.6, red, 0);
    m.taperBox(0, 5.2, 0, 7.6, 10.0, 7.5, 3.6, 9.8, roof, 0);
    m.taperBox(0, 7.5, 0, 3.6, 9.8, 8.7, 0.3, 9.6, roof, 0);
    m.box(0, 1.8, 4.84, 2.6, 3.2, 0.1, trim, 0);
    m.box(0, 6.1, 4.86, 1.3, 1.3, 0.12, [0.98, 0.82, 0.46], 3);
  }

  // 7. Silver Grain Silo
  {
    const m = builders[MESH.GRAIN_SILO];
    m.cyl(0, 0, 0, 1.9, 1.9, 9.5, 10, [0.7, 0.73, 0.77], 0, false);
    m.blobSphere(0, 9.5, 0, 1.92, 1.65, 1.92, 10, 5, [0.78, 0.81, 0.85], 0, 0, 0);
  }

  // 8 & 9. Wind Turbine Tower + Animated Rotor (pivot at y = 14.2, z = 0.7)
  {
    const wt = builders[MESH.TURBINE_TOWER];
    wt.cyl(0, 0, 0, 0.65, 0.32, 14.0, 8, [0.9, 0.92, 0.95], 0, true);
    wt.box(0, 14.2, 0.15, 0.8, 0.8, 1.5, [0.92, 0.94, 0.96], 0, true);

    const wr = builders[MESH.TURBINE_ROTOR];
    wr.blobSphere(0, 14.2, 0.95, 0.42, 0.42, 0.55, 7, 5, [0.94, 0.95, 0.97], 2);
    for (let b = 0; b < 3; b++) {
      const a = (b / 3) * TAU;
      const dx = cos(a), dy = sin(a);
      const nx = -dy * 0.24, ny = dx * 0.24;
      wr.faceTri(
        [nx, 14.2 + ny, 0.95],
        [-nx, 14.2 - ny, 0.95],
        [dx * 6.4, 14.2 + dy * 6.4, 1.05],
        [0.95, 0.96, 0.98],
        2
      );
      wr.faceTri(
        [-nx, 14.2 - ny, 0.95],
        [nx, 14.2 + ny, 0.95],
        [dx * 6.4, 14.2 + dy * 6.4, 0.88],
        [0.88, 0.9, 0.94],
        2
      );
    }
  }

  // 10. Layered Coastal Cliff Block
  {
    const m = builders[MESH.CLIFF_WALL];
    m.taperBox(0, -1, 0, 9.5, 13.5, 9.0, 7.2, 12.2, [0.46, 0.42, 0.37], 0, 0.8, 0);
    m.taperBox(0.8, 9.0, 0, 7.2, 12.2, 16.5, 4.6, 10.2, [0.52, 0.47, 0.4], 0, 0.6, 0);
    m.box(0.9, 16.7, 0, 4.4, 0.6, 10.0, [0.26, 0.46, 0.22], 0);
  }

  // 11. Distant Sailboat
  {
    const m = builders[MESH.SAILBOAT];
    m.taperBox(0, 0.4, 0, 1.6, 5.4, -0.1, 0.9, 4.2, [0.92, 0.93, 0.96], 0);
    m.box(0, 0.48, 0, 1.65, 0.14, 5.45, [0.16, 0.34, 0.62], 0);
    m.cyl(0, 0.5, -0.3, 0.07, 0.05, 6.2, 5, [0.8, 0.82, 0.85], 0);
    m.faceTri([0, 1.0, -0.25], [0.12, 6.5, -0.25], [0, 1.1, 2.35], [0.98, 0.97, 0.94], 0);
    m.faceTri([0, 1.1, 2.35], [0.12, 6.5, -0.25], [-0.1, 1.0, -0.25], [0.95, 0.94, 0.91], 0);
    m.faceTri([0, 1.1, -0.4], [0, 5.4, -0.32], [0, 1.15, -2.2], [0.96, 0.42, 0.28], 0);
  }

  // 12. Coastal Lighthouse
  {
    const m = builders[MESH.LIGHTHOUSE];
    m.cyl(0, 0, 0, 2.3, 1.95, 3.6, 10, [0.94, 0.94, 0.95], 0, false);
    m.cyl(0, 3.6, 0, 1.95, 1.62, 3.6, 10, [0.76, 0.18, 0.16], 0, false);
    m.cyl(0, 7.2, 0, 1.62, 1.32, 3.6, 10, [0.94, 0.94, 0.95], 0, true);
    m.cyl(0, 10.8, 0, 1.55, 1.55, 0.35, 10, [0.2, 0.22, 0.26], 0, true);
    m.cyl(0, 11.15, 0, 1.15, 1.15, 1.9, 8, [1.0, 0.93, 0.68], 3, true);
    m.cone(0, 13.05, 0, 1.38, 1.5, 8, [0.72, 0.16, 0.15], 0);
  }

  // 13. Steel Roadside Guardrail (6m along Z)
  {
    const m = builders[MESH.GUARDRAIL];
    const steel = [0.66, 0.69, 0.73];
    m.box(0, 0.64, 0, 0.1, 0.26, 6.05, steel, 0);
    m.box(0.08, 0.38, -2.2, 0.12, 0.76, 0.12, [0.45, 0.47, 0.5], 0);
    m.box(0.08, 0.38, 2.2, 0.12, 0.76, 0.12, [0.45, 0.47, 0.5], 0);
    m.box(-0.06, 0.66, 0, 0.04, 0.1, 0.22, [0.95, 0.72, 0.15], 4);
  }

  // 14. Concrete Jersey Barrier (12m chunk length)
  {
    const m = builders[MESH.JERSEY_BARRIER];
    const conc = [0.68, 0.69, 0.71];
    m.taperBox(0, 0, 0, 0.68, 12.02, 0.32, 0.42, 12.02, conc, 0);
    m.taperBox(0, 0.32, 0, 0.42, 12.02, 0.92, 0.24, 12.02, [0.73, 0.74, 0.76], 0);
  }

  // 15. Streetlight (arm extends toward -X, flip via yaw for right/left side)
  {
    const m = builders[MESH.STREETLIGHT];
    const metal = [0.38, 0.41, 0.46];
    m.cyl(0, 0, 0, 0.13, 0.09, 7.6, 6, metal, 0, true);
    m.box(-1.15, 7.55, 0, 2.4, 0.11, 0.11, metal, 0, true);
    m.box(-2.25, 7.46, 0, 0.52, 0.14, 0.28, [0.28, 0.3, 0.34], 0, true);
    m.box(-2.25, 7.37, 0, 0.42, 0.08, 0.22, [1.0, 0.88, 0.62], 3, true);
  }

  // 16. Wooden Utility Pole
  {
    const m = builders[MESH.UTILITY_POLE];
    const wood = [0.38, 0.28, 0.19];
    m.cyl(0, 0, 0, 0.15, 0.11, 8.2, 6, wood, 0, true);
    m.box(0, 7.6, 0, 2.1, 0.14, 0.14, wood, 0, true);
    m.box(-0.85, 7.75, 0, 0.1, 0.2, 0.1, [0.7, 0.78, 0.82], 0);
    m.box(0.85, 7.75, 0, 0.1, 0.2, 0.1, [0.7, 0.78, 0.82], 0);
  }

  // 17. Urban / Suburban Low-Rise Shop
  {
    const m = builders[MESH.URBAN_SHOP];
    m.box(0, 2.8, 0, 8.4, 5.6, 8.8, [0.76, 0.72, 0.66], 5);
    m.box(0, 5.75, 0, 8.7, 0.35, 9.1, [0.28, 0.3, 0.34], 0);
    // Lit ground-floor storefront + colorful awning
    m.box(0, 1.55, -4.43, 6.2, 2.2, 0.08, [0.98, 0.86, 0.58], 3);
    m.taperBox(0, 2.75, -4.75, 6.8, 0.9, 3.25, 6.8, 0.15, [0.82, 0.26, 0.22], 5, 0, 0.35);
    m.box(0, 4.25, -4.44, 4.8, 0.72, 0.1, [0.22, 0.78, 0.92], 4);
  }

  // 18. Roadside Billboard
  {
    const m = builders[MESH.BILLBOARD];
    m.cyl(0, 0, 0, 0.22, 0.18, 6.5, 6, [0.34, 0.36, 0.4], 0, true);
    m.box(0, 7.8, 0, 6.4, 2.9, 0.28, [0.22, 0.24, 0.28], 0, true);
    m.box(0, 7.8, -0.17, 6.0, 2.55, 0.06, [0.2, 0.66, 0.86], 4, false);
    m.box(0, 7.8, 0.17, 6.0, 2.55, 0.06, [0.92, 0.54, 0.22], 4, false);
  }

  // 19. Big City Skyscraper (window-grid faces use aux = 3, neon band uses aux = 4)
  {
    const m = builders[MESH.SKYSCRAPER];
    m.box(0, 18.0, 0, 12.0, 36.0, 12.0, [0.34, 0.4, 0.48], 3);
    m.box(0, 39.5, 0, 8.8, 7.0, 8.8, [0.3, 0.36, 0.44], 3);
    m.box(0, 36.1, 0, 12.3, 0.45, 12.3, [0.22, 0.84, 0.96], 4);
    m.cyl(0, 43.0, 0, 0.18, 0.06, 4.8, 5, [0.6, 0.62, 0.66], 0);
    m.blobSphere(0, 47.9, 0, 0.28, 0.28, 0.28, 5, 4, [1.0, 0.18, 0.16], 4);
  }

  // 20. Interstate Overhead Highway Sign Gantry (spans 25m across 6-lane highway)
  {
    const m = builders[MESH.HIGHWAY_GANTRY];
    const steel = [0.58, 0.61, 0.65];
    m.cyl(-13.2, 0, 0, 0.26, 0.22, 7.6, 6, steel, 0, true);
    m.cyl(13.2, 0, 0, 0.26, 0.22, 7.6, 6, steel, 0, true);
    m.box(0, 7.35, 0, 26.8, 0.45, 0.45, steel, 0, true);
    // Green reflective highway signs facing approaching driver (+Z)
    m.box(-4.6, 7.25, 0.3, 6.8, 2.3, 0.12, [0.06, 0.42, 0.24], 4, true);
    m.box(-4.6, 7.25, 0.38, 5.8, 0.32, 0.05, [0.92, 0.96, 0.94], 4, false);
    m.box(4.8, 7.25, 0.3, 6.2, 2.1, 0.12, [0.06, 0.42, 0.24], 4, true);
    m.box(4.8, 7.25, 0.38, 5.1, 0.32, 0.05, [0.92, 0.96, 0.94], 4, false);
  }

  // 21. Bridge Truss & Railing Unit (12m chunk span along Z, placed on left & right deck edges)
  {
    const m = builders[MESH.BRIDGE_TRUSS];
    const steel = [0.62, 0.3, 0.24]; // Classic Golden-Gate / steel bridge oxide-red or tintable via instanceTint!
    // Concrete parapet + steel vertical posts + top chord + X-bracing + warm deck lamp + pier column below
    m.box(0, 0.55, 0, 0.42, 1.1, 12.04, [0.68, 0.7, 0.73], 0, true);
    m.box(0, 3.2, -5.8, 0.38, 5.4, 0.38, steel, 5, true);
    m.box(0, 3.2, 0.0, 0.32, 5.4, 0.32, steel, 5, true);
    m.box(0, 5.85, 0, 0.42, 0.42, 12.06, steel, 5, true);
    // Diagonal truss struts
    m.taperBox(0, 1.1, -5.6, 0.24, 0.32, 5.7, 0.24, 0.32, steel, 5, 0, 5.4);
    m.taperBox(0, 5.7, 0.2, 0.24, 0.32, 1.1, 0.24, 0.32, steel, 5, 0, 5.4);
    // Concrete river pier support extending downward beneath bridge deck
    m.box(0, -7.5, -5.8, 1.35, 15.0, 1.6, [0.58, 0.6, 0.63], 0, false);
    // Warm amber bridge lamp
    m.box(0, 4.9, 0, 0.32, 0.24, 0.32, [1.0, 0.84, 0.48], 3, true);
  }

  // 22. Traffic: Sedan (-Z forward, length ~4.5m, width ~1.88m)
  {
    const m = builders[MESH.SEDAN];
    addWheels(m, 0.88, 0.34, -1.36, 1.36, 0.34, 0.22);
    m.box(0, 0.62, 0, 1.88, 0.56, 4.5, [0.92, 0.92, 0.94], 5, true);
    m.taperBox(0, 0.9, 0.12, 1.72, 2.55, 1.44, 1.42, 1.75, [0.14, 0.18, 0.24], 14, 0, 0.08);
    m.box(0, 1.45, 0.2, 1.4, 0.05, 1.7, [0.92, 0.92, 0.94], 5, false);
    addVehicleLights(m, 0.9, 0.64, -2.25, 2.25);
  }

  // 23. Traffic: Hatchback (length ~3.9m)
  {
    const m = builders[MESH.HATCHBACK];
    addWheels(m, 0.85, 0.32, -1.2, 1.22, 0.32, 0.2);
    m.box(0, 0.6, 0, 1.82, 0.56, 3.85, [0.92, 0.92, 0.94], 5, true);
    m.taperBox(0, 0.88, 0.32, 1.68, 2.45, 1.46, 1.42, 1.85, [0.14, 0.18, 0.24], 14, 0, 0.12);
    m.box(0, 1.47, 0.44, 1.4, 0.05, 1.8, [0.92, 0.92, 0.94], 5, false);
    addVehicleLights(m, 0.86, 0.62, -1.92, 1.92);
  }

  // 24. Traffic: Boxy SUV (length ~4.75m, height ~1.76m)
  {
    const m = builders[MESH.SUV];
    addWheels(m, 0.94, 0.39, -1.46, 1.46, 0.39, 0.25);
    m.box(0, 0.75, 0, 1.98, 0.68, 4.75, [0.92, 0.92, 0.94], 5, true);
    m.taperBox(0, 1.09, 0.38, 1.86, 3.25, 1.74, 1.66, 2.85, [0.14, 0.18, 0.24], 14, 0, 0.08);
    m.box(0, 1.76, 0.46, 1.64, 0.06, 2.8, [0.92, 0.92, 0.94], 5, false);
    // Roof rails
    m.box(-0.72, 1.83, 0.46, 0.06, 0.07, 2.4, [0.22, 0.24, 0.26], 0);
    m.box(0.72, 1.83, 0.46, 0.06, 0.07, 2.4, [0.22, 0.24, 0.26], 0);
    addVehicleLights(m, 0.95, 0.8, -2.37, 2.37);
  }

  // 25. Traffic: Pickup Truck (length ~5.3m)
  {
    const m = builders[MESH.PICKUP];
    addWheels(m, 0.96, 0.4, -1.68, 1.62, 0.4, 0.26);
    m.box(0, 0.78, 0, 2.02, 0.66, 5.3, [0.92, 0.92, 0.94], 5, true);
    // Forward cab
    m.taperBox(0, 1.11, -0.52, 1.88, 2.1, 1.78, 1.68, 1.65, [0.14, 0.18, 0.24], 14, 0, 0.08);
    m.box(0, 1.8, -0.44, 1.66, 0.06, 1.6, [0.92, 0.92, 0.94], 5, false);
    // Dark rear truck bedliner
    m.box(0, 1.13, 1.48, 1.78, 0.08, 2.1, [0.16, 0.17, 0.19], 0, false);
    addVehicleLights(m, 0.97, 0.82, -2.65, 2.65);
  }

  // 26. Articulated Semi-Truck (tractor cab + long box trailer, total length ~14.4m)
  {
    const m = builders[MESH.SEMI_TRUCK];
    // Tractor cab at front (-Z)
    addWheels(m, 1.12, 0.48, -5.8, -3.5, 0.48, 0.3);
    addWheels(m, 1.12, 0.48, 4.4, 5.9, 0.48, 0.32);
    m.box(0, 1.05, -5.75, 2.36, 1.05, 2.3, [0.9, 0.9, 0.92], 5, true);
    m.taperBox(0, 1.58, -4.4, 2.38, 2.4, 3.45, 2.28, 2.05, [0.9, 0.9, 0.92], 5, 0, 0.12);
    m.box(0, 2.35, -5.58, 2.1, 0.72, 0.1, [0.12, 0.16, 0.22], 14, false);
    // Grille
    m.box(0, 1.08, -6.92, 1.35, 0.88, 0.08, [0.72, 0.75, 0.79], 0, false);
    // Trailer box (+Z)
    m.box(0, 2.38, 1.45, 2.52, 2.86, 9.8, [0.88, 0.9, 0.93], 0, true);
    m.box(0, 0.78, -1.8, 1.6, 0.3, 3.2, [0.2, 0.22, 0.25], 0, true);
    addVehicleLights(m, 1.12, 0.92, -6.9, 6.35);
    // Upper trailer clearance marker lights
    m.box(-1.12, 3.72, 6.37, 0.2, 0.1, 0.06, [1.0, 0.2, 0.12], 7);
    m.box(1.12, 3.72, 6.37, 0.2, 0.1, 0.06, [1.0, 0.2, 0.12], 7);
  }

  // 27. Police Cruiser (black & white livery + roof red/blue lightbar aux 8 & 9)
  {
    const m = builders[MESH.POLICE_CRUISER];
    addWheels(m, 0.9, 0.35, -1.42, 1.42, 0.35, 0.24);
    // Black front/rear quarters, white doors
    m.box(0, 0.64, -1.48, 1.92, 0.58, 1.65, [0.1, 0.11, 0.14], 0, true);
    m.box(0, 0.64, 0.0, 1.93, 0.58, 1.55, [0.95, 0.96, 0.98], 0, true);
    m.box(0, 0.64, 1.5, 1.92, 0.58, 1.62, [0.1, 0.11, 0.14], 0, true);
    m.taperBox(0, 0.93, 0.1, 1.76, 2.6, 1.48, 1.46, 1.8, [0.12, 0.16, 0.22], 14, 0, 0.08);
    m.box(0, 1.5, 0.16, 1.44, 0.06, 1.75, [0.95, 0.96, 0.98], 0, false);
    // Push bumper
    m.box(0, 0.62, -2.36, 0.95, 0.48, 0.12, [0.15, 0.16, 0.18], 0, true);
    // Roof strobe lightbar (Left = Red aux 8, Right = Blue aux 9)
    m.box(-0.34, 1.6, 0.05, 0.56, 0.14, 0.28, [1.0, 0.12, 0.16], 8, true);
    m.box(0.34, 1.6, 0.05, 0.56, 0.14, 0.28, [0.16, 0.45, 1.0], 9, true);
    addVehicleLights(m, 0.92, 0.66, -2.31, 2.31);
  }

  // 28. Low-Flying Commercial Airliner (-Z nose)
  {
    const m = builders[MESH.AIRLINER];
    const body = [0.93, 0.95, 0.98];
    const wing = [0.82, 0.85, 0.9];
    const accent = [0.14, 0.44, 0.84];
    m.cyl(0, -0.9, 0, 0.05, 0.05, 0.1, 4, body, 0, false); // anchor
    m.box(0, 0, 0, 2.3, 2.3, 16.5, body, 0, true);
    m.taperBox(0, -1.15, -8.25, 2.3, 0.2, 0.0, 0.7, 3.8, body, 0, 0, -2.1);
    // Swept main wings
    m.faceQuad([-1.1, -0.1, -2.2], [-12.5, 0.45, 2.4], [-12.5, 0.45, 4.1], [-1.1, -0.1, 1.8], wing, 0);
    m.faceQuad([-1.1, -0.25, 1.8], [-12.5, 0.35, 4.1], [-12.5, 0.35, 2.4], [-1.1, -0.25, -2.2], wing, 0);
    m.faceQuad([1.1, -0.1, 1.8], [12.5, 0.45, 4.1], [12.5, 0.45, 2.4], [1.1, -0.1, -2.2], wing, 0);
    m.faceQuad([1.1, -0.25, -2.2], [12.5, 0.35, 2.4], [12.5, 0.35, 4.1], [1.1, -0.25, 1.8], wing, 0);
    // Tailfin + horizontal stabilizers
    m.taperBox(0, 1.1, 6.6, 0.28, 3.2, 5.1, 0.18, 1.5, accent, 0, 0, 1.1);
    m.box(0, 0.4, 7.2, 6.8, 0.18, 1.6, wing, 0, true);
    // Under-wing engines
    m.box(-4.4, -0.85, -0.4, 1.05, 1.05, 2.6, accent, 0, true);
    m.box(4.4, -0.85, -0.4, 1.05, 1.05, 2.6, accent, 0, true);
    // Wingtip night navigation lights (red port, green starboard, white tail)
    m.blobSphere(-12.5, 0.45, 3.2, 0.35, 0.35, 0.35, 5, 4, [1.0, 0.15, 0.12], 4);
    m.blobSphere(12.5, 0.45, 3.2, 0.35, 0.35, 0.35, 5, 4, [0.15, 1.0, 0.32], 4);
  }

  // 29. Wildlife (Deer / Boar silhouette facing +X in local space, rotated by yaw)
  {
    const m = builders[MESH.WILDLIFE];
    const coat = [0.58, 0.39, 0.23];
    const dark = [0.28, 0.19, 0.12];
    m.box(0, 0.88, 0, 0.42, 0.44, 1.25, coat, 5, true);
    // Neck + head (-Z forward)
    m.taperBox(0, 1.02, -0.52, 0.24, 0.28, 1.52, 0.18, 0.22, coat, 5, 0, -0.22);
    m.box(0, 1.56, -0.84, 0.2, 0.2, 0.42, coat, 5, true);
    // Ears / antlers
    m.box(-0.14, 1.78, -0.74, 0.06, 0.26, 0.08, dark, 0, true);
    m.box(0.14, 1.78, -0.74, 0.06, 0.26, 0.08, dark, 0, true);
    // White tail
    m.box(0, 1.0, 0.66, 0.14, 0.18, 0.14, [0.94, 0.92, 0.88], 0, true);
    // 4 slender legs
    for (const lx of [-0.14, 0.14]) {
      for (const lz of [-0.44, 0.44]) {
        m.box(lx, 0.44, lz, 0.09, 0.88, 0.09, dark, 0, true);
      }
    }
  }

  // 30. Ground Quad (XZ plane, UV encoded in r,g in [-1,1])
  {
    const m = builders[MESH.GROUND_QUAD];
    const a = m.v(-0.5, 0.02, -0.5, 0, 1, 0, -1, -1, 0, 0);
    const b = m.v(0.5, 0.02, -0.5, 0, 1, 0, 1, -1, 0, 0);
    const c = m.v(0.5, 0.02, 0.5, 0, 1, 0, 1, 1, 0, 0);
    const d = m.v(-0.5, 0.02, 0.5, 0, 1, 0, -1, 1, 0, 0);
    m.quad(a, d, c, b);
  }

  // 31. Billboard Quad (XY plane, UV encoded in r,g in [-1,1])
  {
    const m = builders[MESH.BILLBOARD_QUAD];
    const a = m.v(-0.5, -0.5, 0, 0, 0, 1, -1, -1, 0, 0);
    const b = m.v(0.5, -0.5, 0, 0, 0, 1, 1, -1, 0, 0);
    const c = m.v(0.5, 0.5, 0, 0, 0, 1, 1, 1, 0, 0);
    const d = m.v(-0.5, 0.5, 0, 0, 0, 1, -1, 1, 0, 0);
    m.quad(a, b, c, d);
  }

  // 32. Additive Light Cone (from origin to -Z, fade in b channel)
  {
    const m = builders[MESH.LIGHT_CONE];
    const segs = 10;
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * TAU;
      const a1 = ((s + 1) / segs) * TAU;
      const c0 = cos(a0), s0 = sin(a0);
      const c1 = cos(a1), s1 = sin(a1);
      const v0 = m.v(c0 * 0.12, s0 * 0.08, 0, c0, s0, 0, c0, s0, 1.0, 0);
      const v1 = m.v(c1 * 0.12, s1 * 0.08, 0, c1, s1, 0, c1, s1, 1.0, 0);
      const v2 = m.v(c1 * 1.0, s1 * 0.55, -1.0, c1, s1, 0, c1, s1, 0.0, 0);
      const v3 = m.v(c0 * 1.0, s0 * 0.55, -1.0, c0, s0, 0, c0, s0, 0.0, 0);
      m.quad(v0, v1, v2, v3);
    }
  }

  // 33. 2022+ Jeep Wrangler JL Sculpted Hood, Rubicon Louvers, Body-Color Cowl & Contoured Catches
  {
    const m = builders[MESH.JEEP_HOOD];
    const paint = [1.0, 1.0, 1.0]; // tinted by jeep_color (aux = 10)
    const paintBevel = [0.87, 0.89, 0.86];
    const paintSide = [0.73, 0.75, 0.72];
    const louver = [0.085, 0.095, 0.115];
    const latch = [0.10, 0.11, 0.13];
    const fender = [0.125, 0.135, 0.155];
    const fenderLip = [0.085, 0.092, 0.108];
    const cx = 0.175; // Vehicle centerline relative to driver left-seat eye at (0,0,0)

    // Body-colored JL windshield cowl panel (aligned strictly inside Left -0.405 & Right +0.755 A-pillars!)
    m.faceQuad(
      [cx - 0.58, -0.304, -0.99],
      [cx + 0.58, -0.304, -0.99],
      [cx + 0.60, -0.308, -1.09],
      [cx - 0.60, -0.308, -1.09],
      paintBevel,
      10
    );
    m.box(cx, -0.304, -1.04, 0.48, 0.008, 0.048, louver, 0, false);

    // Watertight 5-station 2022+ JL sculpted hood sheet (shared vertices across lips, shoulders, bevels & power dome)
    // Columns per station: [0:L_lip, 1:L_out, 2:L_shldr, 3:L_dome, 4:R_dome, 5:R_shldr, 6:R_out, 7:R_lip]
    const stations = [
      // Station 0 (z = -1.09): flush cowl seam aligned with raked JL windshield base (zero side shelf!)
      [
        [cx - 0.625, -0.344, -1.09],
        [cx - 0.60,  -0.308, -1.09],
        [cx - 0.33,  -0.307, -1.09],
        [cx - 0.29,  -0.307, -1.09],
        [cx + 0.29,  -0.307, -1.09],
        [cx + 0.33,  -0.307, -1.09],
        [cx + 0.60,  -0.308, -1.09],
        [cx + 0.625, -0.344, -1.09],
      ],
      // Station 1 (z = -1.18): sculpted JL center power dome rises smoothly above shoulders
      [
        [cx - 0.62, -0.348, -1.18],
        [cx - 0.59, -0.312, -1.18],
        [cx - 0.325, -0.310, -1.18],
        [cx - 0.285, -0.285, -1.18],
        [cx + 0.285, -0.285, -1.18],
        [cx + 0.325, -0.310, -1.18],
        [cx + 0.59, -0.312, -1.18],
        [cx + 0.62, -0.348, -1.18],
      ],
      // Station 2 (z = -1.80): mid-hood aero taper
      [
        [cx - 0.57, -0.376, -1.80],
        [cx - 0.54, -0.340, -1.80],
        [cx - 0.295, -0.334, -1.80],
        [cx - 0.25, -0.312, -1.80],
        [cx + 0.25, -0.312, -1.80],
        [cx + 0.295, -0.334, -1.80],
        [cx + 0.54, -0.340, -1.80],
        [cx + 0.57, -0.376, -1.80],
      ],
      // Station 3 (z = -2.30): tapered JL front hood crown
      [
        [cx - 0.48, -0.406, -2.28],
        [cx - 0.45, -0.370, -2.30],
        [cx - 0.24, -0.362, -2.32],
        [cx - 0.19, -0.346, -2.30],
        [cx + 0.19, -0.346, -2.30],
        [cx + 0.24, -0.362, -2.32],
        [cx + 0.45, -0.370, -2.30],
        [cx + 0.48, -0.406, -2.28],
      ],
      // Station 4 (z = -2.38): curved front grille header nose roll-off
      [
        [cx - 0.46, -0.422, -2.31],
        [cx - 0.44, -0.412, -2.34],
        [cx - 0.23, -0.408, -2.37],
        [cx - 0.18, -0.404, -2.38],
        [cx + 0.18, -0.404, -2.38],
        [cx + 0.23, -0.408, -2.37],
        [cx + 0.44, -0.412, -2.34],
        [cx + 0.46, -0.422, -2.31],
      ],
    ];
    const bandCols = [paintSide, paint, paintBevel, paint, paintBevel, paint, paintSide];
    for (let s = 0; s < stations.length - 1; s++) {
      const r0 = stations[s];
      const r1 = stations[s + 1];
      for (let c = 0; c < 7; c++) {
        const shade = s === 3 ? (c === 3 ? paintBevel : paintSide) : (s === 0 && c === 3 ? paintBevel : bandCols[c]);
        m.faceQuad(r0[c], r0[c + 1], r1[c + 1], r1[c], shade, 10);
      }
    }

    // Signature 2022+ JL Rubicon Dual Hood Heat-Extractor Louver Vents
    for (const side of [-1, 1]) {
      const vx0 = cx + side * 0.125;
      const vx1 = cx + side * 0.235;
      const lx0 = side < 0 ? vx1 : vx0;
      const lx1 = side < 0 ? vx0 : vx1;
      m.faceQuad(
        [lx0, -0.290, -1.32],
        [lx1, -0.286, -1.32],
        [lx1 - side * 0.02, -0.314, -1.78],
        [lx0 - side * 0.02, -0.318, -1.78],
        louver,
        12
      );
      for (let k = 0; k < 3; k++) {
        const sz = -1.40 - k * 0.13;
        const sy = mix(-0.288, -0.315, (k + 0.5) / 3.2);
        m.box(cx + side * (0.175 - k * 0.005), sy + 0.003, sz, 0.086, 0.006, 0.022, [0.16, 0.18, 0.21], 12, false);
      }
    }

    // Sculpted 2022+ JL High-Clearance Trapezoidal Front Fender Flares + Amber DRL Side-Marker Tips
    for (const side of [-1, 1]) {
      const i0 = cx + side * 0.57, o0 = cx + side * 0.81;
      const i1 = cx + side * 0.51, o1 = cx + side * 0.77;
      const i2 = cx + side * 0.45, o2 = cx + side * 0.68;
      if (side < 0) {
        m.faceQuad([o0, -0.388, -1.24], [i0, -0.344, -1.20], [i1, -0.352, -1.76], [o1, -0.398, -1.76], fender, 12);
        m.faceQuad([o1, -0.398, -1.76], [i1, -0.352, -1.76], [i2, -0.382, -2.22], [o2, -0.426, -2.18], fender, 12);
        m.faceQuad([o2, -0.448, -2.20], [i2, -0.408, -2.24], [i2, -0.382, -2.22], [o2, -0.426, -2.18], fenderLip, 12);
      } else {
        m.faceQuad([i0, -0.344, -1.20], [o0, -0.388, -1.24], [o1, -0.398, -1.76], [i1, -0.352, -1.76], fender, 12);
        m.faceQuad([i1, -0.352, -1.76], [o1, -0.398, -1.76], [o2, -0.426, -2.18], [i2, -0.382, -2.22], fender, 12);
        m.faceQuad([i2, -0.408, -2.24], [o2, -0.448, -2.20], [o2, -0.426, -2.18], [i2, -0.382, -2.22], fenderLip, 12);
      }
      m.box(cx + side * 0.58, -0.426, -2.20, 0.11, 0.012, 0.018, [0.85, 0.46, 0.10], 0, false);
      m.taperBox(cx + side * 0.465, -0.376, -2.10, 0.044, 0.11, -0.346, 0.032, 0.075, latch, 12);
      m.box(cx + side * 0.465, -0.340, -2.10, 0.024, 0.016, 0.048, [0.24, 0.26, 0.30], 12, false);
    }
  }

  // 34. 2022+ Jeep Wrangler JL Cabin: Swept-Back Smooth Raked A-Pillars, Curved Corners, Bulky JL Mirrors & Dash
  {
    const m = builders[MESH.JEEP_CABIN];
    const dash = [0.105, 0.115, 0.14];
    const dashTop = [0.145, 0.162, 0.19];
    const bolsterTrim = [0.52, 0.55, 0.52]; // Heritage body-tinted JL dash accent (aux = 10)
    const pillarCol = [0.155, 0.175, 0.208];
    const roofLiner = [0.095, 0.106, 0.128];
    const roofRib = [0.125, 0.138, 0.165];
    const handleCol = [0.205, 0.228, 0.268];
    const housing = [0.115, 0.128, 0.152];
    const housingDark = [0.072, 0.082, 0.098];
    const bodyFrame = [0.88, 0.90, 0.88]; // Interior/door body-painted JL metal (aux = 10)

    // Smooth-shaded 3D superellipse bolster sweeper with analytical Frenet/windshield normals!
    // Guarantees softly curved modern automotive trim contours and smooth rounded corner bends (zero boxiness).
    const sweepSmoothBolster = (pts, segs, col, aux, refVec = [0, -0.569, 0.822], expPow = 0.76) => {
      const rings = [];
      for (let i = 0; i < pts.length; i++) {
        const [px, py, pz, r1, r2] = pts[i];
        const pPrev = pts[max(0, i - 1)];
        const pNext = pts[min(pts.length - 1, i + 1)];
        let tx = pNext[0] - pPrev[0];
        let ty = pNext[1] - pPrev[1];
        let tz = pNext[2] - pPrev[2];
        const tl = hypot(tx, ty, tz) || 1;
        tx /= tl; ty /= tl; tz /= tl;

        // Orthonormalize refVec against tangent T -> B2, and B1 = T x B2
        let rx = refVec[0], ry = refVec[1], rz = refVec[2];
        let d = tx * rx + ty * ry + tz * rz;
        if (abs(d) > 0.94) {
          rx = 0; ry = 1; rz = 0;
          d = ty;
        }
        let b2x = rx - tx * d, b2y = ry - ty * d, b2z = rz - tz * d;
        const b2l = hypot(b2x, b2y, b2z) || 1;
        b2x /= b2l; b2y /= b2l; b2z /= b2l;

        const b1x = ty * b2z - tz * b2y;
        const b1y = tz * b2x - tx * b2z;
        const b1z = tx * b2y - ty * b2x;

        const ring = [];
        for (let s = 0; s < segs; s++) {
          const a = (s / segs) * TAU;
          const ca = cos(a), sa = sin(a);
          const su = (ca >= 0 ? 1 : -1) * Math.pow(abs(ca), expPow) * r1;
          const sv = (sa >= 0 ? 1 : -1) * Math.pow(abs(sa), expPow) * r2;
          const vx = px + b1x * su + b2x * sv;
          const vy = py + b1y * su + b2y * sv;
          const vz = pz + b1z * su + b2z * sv;
          let nx = b1x * (ca / max(r1, 0.004)) + b2x * (sa / max(r2, 0.004));
          let ny = b1y * (ca / max(r1, 0.004)) + b2y * (sa / max(r2, 0.004));
          let nz = b1z * (ca / max(r1, 0.004)) + b2z * (sa / max(r2, 0.004));
          const nl = hypot(nx, ny, nz) || 1;
          ring.push(m.v(vx, vy, vz, nx / nl, ny / nl, nz / nl, col[0], col[1], col[2], aux));
        }
        rings.push(ring);
      }
      for (let i = 0; i < rings.length - 1; i++) {
        const r0 = rings[i];
        const r1 = rings[i + 1];
        for (let s = 0; s < segs; s++) {
          const s2 = (s + 1) % segs;
          m.quad(r0[s], r0[s2], r1[s2], r1[s]);
        }
      }
    };

    // 1. Soft-Touch 2022+ JL Dashboard (strictly bounded inside Left -0.40 & Right +0.75 A-pillars — zero window shelf!)
    m.faceQuad(
      [-0.425, -0.286, -0.71],
      [0.820,  -0.286, -0.71],
      [0.755,  -0.312, -1.01],
      [-0.402, -0.312, -1.01],
      dashTop,
      12
    );
    m.box(0.175, -0.308, -0.975, 1.08, 0.014, 0.036, housingDark, 0, false);
    // Lower dash body bounded at x_left = -0.435 so nothing juts into driver side window
    m.box(0.195, -0.445, -0.725, 1.26, 0.31, 0.11, dash, 12, true);
    m.faceQuad(
      [0.23, -0.334, -0.666],
      [0.78, -0.334, -0.666],
      [0.78, -0.298, -0.674],
      [0.23, -0.298, -0.674],
      bolsterTrim,
      10
    );
    m.faceQuad(
      [-0.42, -0.334, -0.666],
      [-0.22, -0.334, -0.666],
      [-0.22, -0.298, -0.674],
      [-0.42, -0.298, -0.674],
      bolsterTrim,
      10
    );
    // Center infotainment touchscreen bezel silhouette
    m.taperBox(0.38, -0.355, -0.682, 0.25, 0.04, -0.242, 0.24, 0.036, housing, 12);
    m.faceQuad(
      [0.275, -0.342, -0.660],
      [0.485, -0.342, -0.660],
      [0.480, -0.252, -0.663],
      [0.280, -0.252, -0.663],
      [0.04, 0.055, 0.075],
      14
    );

    // Driver Door Upper Beltline Trim Sill & Painted Door Shoulder (sweeping backward outside Left A-pillar!)
    sweepSmoothBolster(
      [
        [-0.422, -0.318, -1.015, 0.024, 0.026],
        [-0.452, -0.312, -0.720, 0.026, 0.028],
        [-0.482, -0.305, -0.320, 0.028, 0.028],
        [-0.505, -0.300,  0.120, 0.028, 0.028],
      ],
      10,
      dashTop,
      12,
      [0, 1, 0]
    );
    // Exterior body-colored driver door upper lip + black lower door card
    m.faceQuad(
      [-0.565, -0.332, -0.20],
      [-0.480, -0.312, -0.20],
      [-0.428, -0.320, -1.02],
      [-0.505, -0.342, -1.02],
      bodyFrame,
      10
    );
    m.faceQuad(
      [-0.495, -0.560, -0.20],
      [-0.485, -0.305, -0.20],
      [-0.420, -0.318, -1.01],
      [-0.435, -0.560, -1.01],
      dash,
      12
    );

    // Signature Circular 2022+ JL Jet-Turbine HVAC Vents (outboard driver + center-left + center-right)
    for (const vx of [-0.335, 0.215, 0.555]) {
      const vy = -0.316;
      const vz = -0.665;
      const rOut = 0.030;
      const rIn = 0.022;
      const segs = 14;
      for (let s = 0; s < segs; s++) {
        const a0 = (s / segs) * TAU;
        const a1 = ((s + 1) / segs) * TAU;
        const c0 = cos(a0), s0 = sin(a0);
        const c1 = cos(a1), s1 = sin(a1);
        m.faceQuad(
          [vx + c0 * rIn, vy + s0 * rIn, vz + 0.004],
          [vx + c0 * rOut, vy + s0 * rOut, vz],
          [vx + c1 * rOut, vy + s1 * rOut, vz],
          [vx + c1 * rIn, vy + s1 * rIn, vz + 0.004],
          [0.36, 0.40, 0.46],
          12
        );
        m.faceTri(
          [vx, vy, vz - 0.006],
          [vx + c0 * rIn, vy + s0 * rIn, vz + 0.003],
          [vx + c1 * rIn, vy + s1 * rIn, vz + 0.003],
          [0.05, 0.06, 0.08],
          0
        );
      }
    }

    // 2. Open-Front Multi-Faceted JL Instrument Binnacle Hood + Unobstructed Digital OLED Cluster (aux = 11)
    m.box(0.0, -0.254, -0.748, 0.256, 0.072, 0.080, housingDark, 0, false);
    m.taperBox(-0.148, -0.288, -0.755, 0.070, 0.142, -0.218, 0.052, 0.138, dashTop, 12, 0.008, 0);
    m.taperBox( 0.148, -0.288, -0.755, 0.070, 0.142, -0.218, 0.052, 0.138, dashTop, 12, -0.008, 0);
    m.taperBox(0.0, -0.218, -0.755, 0.336, 0.138, -0.203, 0.252, 0.130, pillarCol, 12, 0, -0.004);
    {
      const sx0 = -0.105, sx1 = 0.105;
      const sy0 = -0.281, sy1 = -0.233;
      const sz = -0.703;
      const qa = m.v(sx0, sy0, sz, 0, 0, 1, 0, 0, 0, 11);
      const qb = m.v(sx1, sy0, sz, 0, 0, 1, 1, 0, 0, 11);
      const qc = m.v(sx1, sy1, sz, 0, 0, 1, 1, 1, 0, 11);
      const qd = m.v(sx0, sy1, sz, 0, 0, 1, 0, 1, 0, 11);
      m.quad(qa, qb, qc, qd);
    }

    // 3. Continuous Smooth 2022+ Wrangler JL Raked Windshield U-Frame!
    // Windshield plane rakes 48 cm BACKWARDS from cowl (y=-0.315, z=-1.015) to header (y=+0.390, z=-0.535),
    // so from the driver's eye (0,0,0) the Left A-pillar sweeps boldly LEFT & BACKWARDS (~29 deg on screen!)
    // and rounds smoothly through a 7-segment curved corner arc into the flush top header (zero boxiness, zero overhang!).
    const zOnWindshield = (y) => -1.015 + ((y + 0.315) / 0.705) * 0.480;
    const uFramePts = [];
    const innerPaintPts = [];

    // Left A-pillar rising & sweeping backward/leftward from cowl to upper corner entry
    const leftSpine = [
      [-0.394, -0.320],
      [-0.402, -0.180],
      [-0.410, -0.030],
      [-0.415,  0.125],
      [-0.416,  0.265],
    ];
    for (const [lx, ly] of leftSpine) {
      const lz = zOnWindshield(ly);
      uFramePts.push([lx, ly, lz, 0.033, 0.039]);
      innerPaintPts.push([lx + 0.022, ly - 0.002, lz - 0.016, 0.015, 0.018]);
    }
    // Smooth 7-point curved upper-left JL windshield corner radius (R = 0.122m)
    const cLx = -0.294, cLy = 0.265, cR = 0.122;
    for (let k = 1; k <= 6; k++) {
      const th = (k / 6) * (PI * 0.5);
      const ax = cLx - cos(th) * cR;
      const ay = cLy + sin(th) * cR;
      const az = zOnWindshield(ay);
      uFramePts.push([ax, ay, az, 0.033, 0.038]);
      innerPaintPts.push([ax + cos(th) * 0.021, ay - sin(th) * 0.020, az - 0.016, 0.015, 0.018]);
    }
    // Mid-header station
    uFramePts.push([0.175, 0.387, zOnWindshield(0.387), 0.034, 0.038]);
    innerPaintPts.push([0.175, 0.367, zOnWindshield(0.387) - 0.016, 0.015, 0.018]);

    // Smooth 7-point curved upper-right JL windshield corner radius
    const cRx = 0.644, cRy = 0.265;
    for (let k = 0; k <= 5; k++) {
      const th = (k / 6) * (PI * 0.5);
      const ax = cRx + sin(th) * cR;
      const ay = cRy + cos(th) * cR;
      const az = zOnWindshield(ay);
      uFramePts.push([ax, ay, az, 0.033, 0.038]);
      innerPaintPts.push([ax - sin(th) * 0.021, ay - cos(th) * 0.020, az - 0.016, 0.015, 0.018]);
    }
    // Right A-pillar descending from upper corner back down to passenger cowl
    const rightSpine = [
      [0.766,  0.265],
      [0.765,  0.125],
      [0.760, -0.030],
      [0.752, -0.180],
      [0.744, -0.320],
    ];
    for (const [rx, ry] of rightSpine) {
      const rz = zOnWindshield(ry);
      uFramePts.push([rx, ry, rz, 0.034, 0.039]);
      innerPaintPts.push([rx - 0.022, ry - 0.002, rz - 0.016, 0.015, 0.018]);
    }

    sweepSmoothBolster(uFramePts, 14, pillarCol, 12);
    sweepSmoothBolster(innerPaintPts, 10, bodyFrame, 10);

    // 4. Sculpted Curved 2022+ JL Ergonomic A-Pillar Grab Handles (angled along the exact swept-back pillar rake!)
    {
      const lHandlePts = [];
      const rHandlePts = [];
      const nH = 11;
      for (let i = 0; i < nH; i++) {
        const t = i / (nH - 1);
        const hy = mix(-0.155, 0.145, t);
        const hzBase = zOnWindshield(hy);
        // Smooth arch bowing into cabin (+X, +Z) with flared top/bottom mounting pods
        const arch = Math.pow(sin(t * PI), 0.72);
        const podFlare = 1.0 + 0.42 * Math.pow(abs(t - 0.5) * 2.0, 4.0);
        const rTube = 0.0125 * podFlare;
        const lxBase = mix(-0.402, -0.415, t);
        lHandlePts.push([
          lxBase + 0.018 + arch * 0.034,
          hy,
          hzBase + 0.028 + arch * 0.038,
          rTube,
          rTube * 1.12,
        ]);
        const rxBase = mix(0.752, 0.765, t);
        rHandlePts.push([
          rxBase - 0.018 - arch * 0.034,
          hy,
          hzBase + 0.028 + arch * 0.038,
          rTube,
          rTube * 1.12,
        ]);
      }
      sweepSmoothBolster(lHandlePts, 12, handleCol, 12);
      sweepSmoothBolster(rHandlePts, 12, handleCol, 12);
      // Recessed metallic Torx bolt heads in top & bottom JL grab-handle mounting pods
      m.box(-0.376, -0.140, zOnWindshield(-0.140) + 0.044, 0.008, 0.010, 0.006, [0.44, 0.48, 0.55], 12, false);
      m.box(-0.388,  0.130, zOnWindshield(0.130)  + 0.044, 0.008, 0.010, 0.006, [0.44, 0.48, 0.55], 12, false);
    }

    // 5. Rearward Padded JL Roll-Bar Rails + Overhead Freedom-Top Ceiling Panel
    // Sweeps BACKWARDS (+Z) from the curved upper A-pillar corners along the door tops (zero side overhang!)
    sweepSmoothBolster(
      [
        [-0.396, 0.342, -0.562, 0.034, 0.036],
        [-0.416, 0.378, -0.340, 0.036, 0.038],
        [-0.436, 0.398, -0.040, 0.038, 0.040],
        [-0.450, 0.408,  0.240, 0.038, 0.040],
      ],
      12,
      pillarCol,
      12,
      [0, 1, 0]
    );
    sweepSmoothBolster(
      [
        [0.746, 0.342, -0.562, 0.034, 0.036],
        [0.766, 0.378, -0.340, 0.036, 0.038],
        [0.786, 0.398, -0.040, 0.038, 0.040],
        [0.800, 0.408,  0.240, 0.038, 0.040],
      ],
      12,
      pillarCol,
      12,
      [0, 1, 0]
    );
    // Overhead Freedom-Top Molded Ceiling Panel (strictly bounded between left & right roll-bars!)
    m.faceQuad(
      [-0.375, 0.405, -0.540],
      [0.725,  0.405, -0.540],
      [0.790,  0.432,  0.240],
      [-0.440, 0.432,  0.240],
      roofLiner,
      0
    );
    // Tucked sun visors & Freedom-Top quick-release latches along raked header
    m.box(0.175, 0.412, -0.18, 0.022, 0.012, 0.68, roofRib, 12, true);
    m.box(0.01,  0.374, -0.505, 0.036, 0.014, 0.045, handleCol, 12, true);
    m.box(0.34,  0.374, -0.505, 0.036, 0.014, 0.045, handleCol, 12, true);
    m.box(-0.115, 0.368, -0.500, 0.25, 0.016, 0.072, roofRib, 12, true);
    m.box( 0.465, 0.368, -0.500, 0.25, 0.016, 0.072, roofRib, 12, true);

    // 6. Contoured Rounded-Corner 2022+ JL Rearview Mirror Stalk & Housing (glass MIRROR_REAR at z = -0.562)
    m.taperBox(0.14, 0.285, -0.580, 0.024, 0.026, 0.382, 0.032, 0.034, housingDark, 12);
    {
      const mcx = 0.14, mcy = 0.264, mcz = -0.564;
      const rSegs = 20;
      const ringFront = [], ringRim = [], ringInner = [], ringBack = [];
      for (let s = 0; s < rSegs; s++) {
        const a = (s / rSegs) * TAU;
        const ca = cos(a), sa = sin(a);
        const su = (ca >= 0 ? 1 : -1) * Math.pow(abs(ca), 0.62);
        const sv = (sa >= 0 ? 1 : -1) * Math.pow(abs(sa), 0.68);
        // Subtle modern trapezoidal taper (slightly wider across top)
        const tw = 1.0 + 0.06 * sv;
        const ux = su * 0.126 * tw;
        const uy = sv * 0.033;
        let nx = ca * 0.35, ny = sa * 0.90, nz = 0.25;
        const nl = hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        ringRim.push(m.v(mcx + ux, mcy + uy, mcz + 0.004, nx, ny, 0.35, housing[0], housing[1], housing[2], 12));
        ringInner.push(m.v(mcx + su * 0.117 * tw, mcy + sv * 0.0265, mcz + 0.001, -ca * 0.5, -sa * 0.5, 0.7, housingDark[0], housingDark[1], housingDark[2], 0));
        ringFront.push(m.v(mcx + ux * 0.94, mcy + uy * 0.92, mcz - 0.022, nx, ny, -0.35, housingDark[0], housingDark[1], housingDark[2], 12));
        ringBack.push(m.v(mcx + ux * 0.65, mcy + uy * 0.65, mcz - 0.030, 0, 0, -1, housingDark[0], housingDark[1], housingDark[2], 12));
      }
      for (let s = 0; s < rSegs; s++) {
        const s2 = (s + 1) % rSegs;
        m.quad(ringFront[s], ringFront[s2], ringRim[s2], ringRim[s]);
        m.quad(ringRim[s], ringRim[s2], ringInner[s2], ringInner[s]);
        m.quad(ringBack[s], ringBack[s2], ringFront[s2], ringFront[s]);
      }
    }

    // 7. Big, Bulky 2022+ Jeep Wrangler JL Door-Mounted Side Mirror + Chunky Twin-Ribbed Off-Road Arm!
    // Massive ~22cm x 18cm x 11cm rounded-corner off-road JL shell with thick protective bezel & upper visor brow
    sweepSmoothBolster(
      [
        [-0.432, -0.238, -0.975, 0.030, 0.032],
        [-0.495, -0.214, -0.978, 0.032, 0.030],
        [-0.568, -0.194, -0.985, 0.030, 0.028],
      ],
      12,
      housing,
      12,
      [0, 0, 1]
    );
    // Horizontal twin aero-ribs along chunky JL mirror arm + door-hinge gusset base
    m.box(-0.495, -0.205, -0.950, 0.115, 0.010, 0.010, housingDark, 12, true);
    m.box(-0.495, -0.224, -0.950, 0.115, 0.010, 0.010, housingDark, 12, true);
    m.taperBox(-0.445, -0.295, -0.975, 0.045, 0.068, -0.215, 0.040, 0.058, housing, 12);
    {
      const scx = -0.584, scy = -0.148, scz = -0.955;
      const sSegs = 24;
      const rBezelOut = [], rBezelIn = [], rShellMid = [], rShellNose = [], rPaintCap = [];
      for (let s = 0; s < sSegs; s++) {
        const a = (s / sSegs) * TAU;
        const ca = cos(a), sa = sin(a);
        // Rounded-corner Wrangler JL off-road superellipse (wider-than-tall 21.8cm x 18.0cm, subtle outer taper)
        const su = (ca >= 0 ? 1 : -1) * Math.pow(abs(ca), 0.64);
        const sv = (sa >= 0 ? 1 : -1) * Math.pow(abs(sa), 0.66);
        const outerTaper = su < 0 ? 1.0 - 0.06 * (-su) : 1.0 + 0.02 * su;
        const hwOut = 0.109;
        const hhOut = 0.090 * outerTaper;
        const hwIn = 0.088;
        const hhIn = 0.071 * outerTaper;

        const ox = su * hwOut;
        const oy = sv * hhOut;
        const ix = su * hwIn;
        const iy = sv * hhIn;
        // 10.5-deg inward driver-facing yaw + overhanging upper JL rain-visor brow (+1.6cm at top)
        const tiltZ = ox * 0.185;
        const visorZ = max(0.0, sv) * 0.016;

        let nx = ca * 0.85, ny = sa * 0.85, nz = 0.25;
        const nl = hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;

        rBezelOut.push(
          m.v(scx + ox, scy + oy, scz + tiltZ + 0.012 + visorZ, nx * 0.72, ny * 0.72, 0.68, housing[0], housing[1], housing[2], 12)
        );
        rBezelIn.push(
          m.v(scx + ix, scy + iy, scz + ix * 0.185 + 0.002, -ca * 0.55, -sa * 0.55, 0.62, housingDark[0], housingDark[1], housingDark[2], 12)
        );
        rShellMid.push(
          m.v(scx + ox * 1.02, scy + oy * 1.01, scz + tiltZ - 0.044, nx, ny, -0.18, housing[0], housing[1], housing[2], 12)
        );
        rPaintCap.push(
          m.v(scx + ox * 0.90, scy + oy * 0.89, scz + tiltZ - 0.086, nx * 0.65, ny * 0.65, -0.75, bodyFrame[0], bodyFrame[1], bodyFrame[2], 10)
        );
        rShellNose.push(
          m.v(scx + ox * 0.52, scy + oy * 0.52, scz + tiltZ - 0.104, nx * 0.25, ny * 0.25, -0.96, bodyFrame[0], bodyFrame[1], bodyFrame[2], 10)
        );
      }
      const capCenter = m.v(scx, scy, scz - 0.108, 0, 0, -1, bodyFrame[0], bodyFrame[1], bodyFrame[2], 10);
      for (let s = 0; s < sSegs; s++) {
        const s2 = (s + 1) % sSegs;
        m.quad(rBezelOut[s], rBezelOut[s2], rBezelIn[s2], rBezelIn[s]);
        m.quad(rShellMid[s], rShellMid[s2], rBezelOut[s2], rBezelOut[s]);
        m.quad(rPaintCap[s], rPaintCap[s2], rShellMid[s2], rShellMid[s]);
        m.quad(rShellNose[s], rShellNose[s2], rPaintCap[s2], rPaintCap[s]);
        m.tri(capCenter, rShellNose[s2], rShellNose[s]);
      }
    }
  }

  // 35. 2022+ Jeep Wrangler JL 3-Spoke Steering Wheel (mounted at (0.0, -0.348, -0.595))
  {
    const m = builders[MESH.JEEP_WHEEL];
    const grip = [0.19, 0.215, 0.255];
    const hubCol = [0.15, 0.17, 0.205];
    const trimSilver = [0.46, 0.50, 0.56];
    const segs = 32;
    const R = 0.186;
    const rTube = 0.0185;
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * TAU;
      const a1 = ((s + 1) / segs) * TAU;
      const c0 = cos(a0), s0 = sin(a0);
      const c1 = cos(a1), s1 = sin(a1);
      const p0i = [c0 * (R - rTube), s0 * (R - rTube), rTube];
      const p1i = [c1 * (R - rTube), s1 * (R - rTube), rTube];
      const p1o = [c1 * (R + rTube), s1 * (R + rTube), rTube];
      const p0o = [c0 * (R + rTube), s0 * (R + rTube), rTube];
      const b0i = [c0 * (R - rTube), s0 * (R - rTube), -rTube];
      const b1i = [c1 * (R - rTube), s1 * (R - rTube), -rTube];
      const b1o = [c1 * (R + rTube), s1 * (R + rTube), -rTube];
      const b0o = [c0 * (R + rTube), s0 * (R + rTube), -rTube];
      m.faceQuad(p0i, p0o, p1o, p1i, grip, 12);
      m.faceQuad(p0o, b0o, b1o, p1o, grip, 12);
      m.faceQuad(b0i, p0i, p1i, b1i, grip, 12);
    }
    const hubSegs = 16;
    const rHub = 0.056;
    const rRing = 0.044;
    for (let s = 0; s < hubSegs; s++) {
      const a0 = (s / hubSegs) * TAU;
      const a1 = ((s + 1) / hubSegs) * TAU;
      const c0 = cos(a0), s0 = sin(a0);
      const c1 = cos(a1), s1 = sin(a1);
      m.faceTri([0, 0, 0.024], [c0 * rRing, s0 * rRing, 0.022], [c1 * rRing, s1 * rRing, 0.022], hubCol, 12);
      m.faceQuad(
        [c0 * rRing, s0 * rRing, 0.022],
        [c0 * (rRing + 0.005), s0 * (rRing + 0.005), 0.021],
        [c1 * (rRing + 0.005), s1 * (rRing + 0.005), 0.021],
        [c1 * rRing, s1 * rRing, 0.022],
        trimSilver,
        12
      );
      m.faceQuad(
        [c0 * (rRing + 0.005), s0 * (rRing + 0.005), 0.021],
        [c0 * rHub, s0 * rHub, 0.016],
        [c1 * rHub, s1 * rHub, 0.016],
        [c1 * (rRing + 0.005), s1 * (rRing + 0.005), 0.021],
        hubCol,
        12
      );
      m.faceQuad(
        [c0 * rHub, s0 * rHub, 0.016],
        [c0 * rHub, s0 * rHub, -0.012],
        [c1 * rHub, s1 * rHub, -0.012],
        [c1 * rHub, s1 * rHub, 0.016],
        hubCol,
        12
      );
    }
    m.box(-0.112, -0.018, 0.004, 0.125, 0.028, 0.020, hubCol, 12, true);
    m.box(-0.112, -0.018, 0.015, 0.105, 0.012, 0.004, trimSilver, 12, false);
    m.box(0.112, -0.018, 0.004, 0.125, 0.028, 0.020, hubCol, 12, true);
    m.box(0.112, -0.018, 0.015, 0.105, 0.012, 0.004, trimSilver, 12, false);
    m.box(0.0, -0.112, 0.004, 0.036, 0.125, 0.020, hubCol, 12, true);
    m.box(0.0, -0.112, 0.015, 0.018, 0.095, 0.004, trimSilver, 12, false);
    m.box(0, R, 0.005, 0.018, 0.039, 0.039, [0.76, 0.34, 0.16], 12, true);
  }

  // 36. Windshield Wiper Arm & Blade (pivots around local 0,0,0 in raked windshield plane, rests pointing +X)
  {
    const m = builders[MESH.JEEP_WIPER];
    const blade = [0.12, 0.14, 0.17];
    m.box(0.09, 0.01, 0.0, 0.19, 0.012, 0.012, blade, 12, true);
    m.box(0.23, 0.018, 0.006, 0.28, 0.016, 0.014, [0.07, 0.08, 0.11], 12, true);
  }

  // 37. Rounded-Corner 2022+ JL Rearview Mirror Glass Polygon (UV in r,g in [0,1], aux = 0)
  {
    const m = builders[MESH.MIRROR_REAR];
    const cx = 0.14, cy = 0.264, cz = -0.562;
    const rSegs = 20;
    const cIdx = m.v(cx, cy, cz, 0, 0, 1, 0.5, 0.5, 0, 0);
    const ring = [];
    for (let s = 0; s < rSegs; s++) {
      const a = (s / rSegs) * TAU;
      const ca = cos(a), sa = sin(a);
      const su = (ca >= 0 ? 1 : -1) * Math.pow(abs(ca), 0.62);
      const sv = (sa >= 0 ? 1 : -1) * Math.pow(abs(sa), 0.68);
      const tw = 1.0 + 0.06 * sv;
      ring.push(
        m.v(cx + su * 0.118 * tw, cy + sv * 0.027, cz, 0, 0, 1, clamp(0.5 + su * 0.5, 0, 1), clamp(0.5 + sv * 0.5, 0, 1), 0, 0)
      );
    }
    for (let s = 0; s < rSegs; s++) {
      m.tri(cIdx, ring[s], ring[(s + 1) % rSegs]);
    }
  }

  // 38. Wide, Rounded-Corner 2022+ JL Driver-Side Mirror Glass Polygon (UV in r,g in [0,1], aux = 1)
  {
    const m = builders[MESH.MIRROR_SIDE];
    const scx = -0.584, scy = -0.148, scz = -0.953;
    const sSegs = 24;
    const cIdx = m.v(scx, scy, scz, 0.18, 0, 0.98, 0.5, 0.5, 1, 1);
    const ring = [];
    for (let s = 0; s < sSegs; s++) {
      const a = (s / sSegs) * TAU;
      const ca = cos(a), sa = sin(a);
      const su = (ca >= 0 ? 1 : -1) * Math.pow(abs(ca), 0.64);
      const sv = (sa >= 0 ? 1 : -1) * Math.pow(abs(sa), 0.66);
      const outerTaper = su < 0 ? 1.0 - 0.06 * (-su) : 1.0 + 0.02 * su;
      const ix = su * 0.089;
      const iy = sv * 0.072 * outerTaper;
      ring.push(
        m.v(
          scx + ix,
          scy + iy,
          scz + ix * 0.185,
          0.18,
          0,
          0.98,
          clamp(0.5 + su * 0.5, 0, 1),
          clamp(0.5 + sv * 0.5, 0, 1),
          1,
          1
        )
      );
    }
    for (let s = 0; s < sSegs; s++) {
      m.tri(cIdx, ring[s], ring[(s + 1) % sSegs]);
    }
  }

  // Pack all meshes into a single shared static VBO & Uint32 IBO
  let totalFloats = 0;
  let totalIndices = 0;
  const entries = new Array(MESH.COUNT);
  for (let i = 0; i < MESH.COUNT; i++) {
    const b = builders[i];
    const baseVertex = totalFloats / 10;
    const firstIndex = totalIndices;
    const indexCount = b.iData.length;
    entries[i] = {
      baseVertex,
      firstIndex,
      byteOffset: firstIndex * 4,
      indexCount,
    };
    totalFloats += b.vData.length;
    totalIndices += indexCount;
  }

  const allVerts = new Float32Array(totalFloats);
  const allIdx = new Uint32Array(totalIndices);
  let vo = 0;
  let io = 0;
  for (let i = 0; i < MESH.COUNT; i++) {
    const b = builders[i];
    const baseV = entries[i].baseVertex;
    allVerts.set(b.vData, vo);
    for (let k = 0; k < b.iData.length; k++) {
      allIdx[io + k] = b.iData[k] + baseV;
    }
    vo += b.vData.length;
    io += b.iData.length;
    b.vData = null;
    b.iData = null;
  }

  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, allVerts, gl.STATIC_DRAW);

  const ibo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, allIdx, gl.STATIC_DRAW);

  return { vbo, ibo, entries };
}

/* -------------------------------------------------------------------------- */
/* Raw WebGL 2 / GLSL ES 3.00 Shaders (Zero Shadow Maps, Zero RTT)            */
/* -------------------------------------------------------------------------- */

const GLSL_COMMON = `
precision highp float;

float sat(float x) { return clamp(x, 0.0, 1.0); }
vec3 sat3(vec3 x) { return clamp(x, vec3(0.0), vec3(1.0)); }
float ss(float a, float b, float x) {
  float t = clamp((x - a) / (b - a), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}
float h21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vn2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x),
    mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float fbmCloud(vec2 p) {
  float s = 0.55 * vn2(p);
  p = p * 2.07 + vec2(13.7, 29.3);
  s += 0.30 * vn2(p);
  p = p * 2.03 + vec2(7.1, 19.9);
  s += 0.15 * vn2(p);
  return s;
}
vec3 acesTone(vec3 x) {
  return sat3((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14));
}
`;

const SKY_VS = `#version 300 es
${GLSL_COMMON}
out vec2 vNdc;
void main() {
  vec2 pos = vec2(float((gl_VertexID & 1) * 4 - 1), float((gl_VertexID >> 1) * 4 - 1));
  vNdc = pos;
  gl_Position = vec4(pos, 0.9999, 1.0);
}
`;

const SKY_FS = `#version 300 es
${GLSL_COMMON}
in vec2 vNdc;
out vec4 fragColor;

uniform vec3 uCamFwd;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec2 uTanHalfFov;
uniform vec3 uSkyTop;
uniform vec3 uSkyMid;
uniform vec3 uFogCol;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec4 uSkyParams; // x: time, y: cloudCover, z: nightFactor, w: lightning

void main() {
  vec3 rd = normalize(
    uCamFwd + vNdc.x * uTanHalfFov.x * uCamRight + vNdc.y * uTanHalfFov.y * uCamUp
  );
  float h = clamp(rd.y, -0.15, 1.0);
  float up = sat(h);

  vec3 sky = mix(uFogCol, uSkyMid, pow(up, 0.42));
  sky = mix(sky, uSkyTop, pow(up, 1.35));

  // Sun disc + atmospheric Mie scattering halo
  float mu = max(dot(rd, uSunDir), 0.0);
  float sunVis = 1.0 - sat(uSkyParams.y * 0.85);
  sky += uSunCol * (pow(mu, 7.0) * 0.28 + pow(mu, 64.0) * 0.65 * sunVis + ss(0.9988, 0.9996, mu) * 2.8 * sunVis);

  // Night moon & subtle twinkling starfield
  if (uSkyParams.z > 0.02 && rd.y > 0.02) {
    vec3 moonDir = normalize(vec3(-uSunDir.x, max(-uSunDir.y, 0.32), uSunDir.z));
    float mDot = max(dot(rd, moonDir), 0.0);
    sky += vec3(0.65, 0.76, 0.95) * (pow(mDot, 120.0) * 0.25 + ss(0.9991, 0.9996, mDot) * 1.4) * uSkyParams.z * sunVis;

    vec2 starUv = rd.xz / (rd.y + 0.35) * 95.0;
    vec2 cell = floor(starUv);
    vec2 f = fract(starUv) - 0.5;
    float sh = h21(cell);
    if (sh > 0.965) {
      float tw = 0.55 + 0.45 * sin(uSkyParams.x * 2.4 + sh * 90.0);
      float st = ss(0.28, 0.02, length(f)) * tw * ss(0.03, 0.28, rd.y) * (1.0 - sat(uSkyParams.y * 1.3));
      sky += vec3(0.82, 0.88, 1.0) * st * uSkyParams.z * 0.95;
    }
  }

  // Drifting procedural clouds + sheet lightning
  if (rd.y > 0.005) {
    vec2 cuv = rd.xz / (rd.y + 0.14) * 0.65 + vec2(uSkyParams.x * 0.012, uSkyParams.x * 0.006);
    float n = fbmCloud(cuv);
    float thresh = mix(0.68, 0.28, uSkyParams.y);
    float cl = ss(thresh, thresh + 0.26, n) * ss(0.01, 0.18, rd.y);
    vec3 cloudLit = mix(uSkyMid * 0.85 + vec3(0.18), uSunCol * 0.95 + vec3(0.25), 0.45 + 0.4 * mu);
    cloudLit = mix(cloudLit, vec3(0.08, 0.10, 0.14), uSkyParams.z * 0.78);
    cloudLit = mix(cloudLit, uFogCol * 0.88, sat(uSkyParams.y - 0.45) * 0.55);
    // Distant storm sheet-lightning flash inside upper clouds
    float flashMask = uSkyParams.w * ss(0.35, 0.78, n) * ss(0.04, 0.35, rd.y);
    cloudLit += vec3(0.75, 0.84, 1.0) * flashMask * 2.4;
    sky = mix(sky, cloudLit, cl * sat(0.25 + uSkyParams.y * 0.85));
  }

  // Horizon haze blend
  sky = mix(uFogCol, sky, ss(-0.04, 0.10, rd.y));
  fragColor = vec4(acesTone(sky), 1.0);
}
`;

const ROAD_VS = `#version 300 es
${GLSL_COMMON}
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNrm;
layout(location = 2) in vec3 aCol;
layout(location = 3) in vec3 aMeta; // x: lateral u, y: wrapped s, z: surface code

uniform mat4 uViewProj;

out vec3 vWorldPos;
out vec3 vNormal;
out vec3 vColor;
out vec3 vMeta;

void main() {
  vWorldPos = aPos;
  vNormal = aNrm;
  vColor = aCol;
  vMeta = aMeta;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}
`;

const ROAD_FS = `#version 300 es
${GLSL_COMMON}
in vec3 vWorldPos;
in vec3 vNormal;
in vec3 vColor;
in vec3 vMeta;
out vec4 fragColor;

uniform vec3 uCamPos;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uAmbCol;
uniform vec3 uFogCol;
uniform vec4 uEnvParams; // x: fogDensity, y: wetness, z: time, w: nightFactor
uniform vec3 uJeepLightPos;
uniform vec3 uJeepLightDir;
uniform float uHeadlightStrength;
uniform vec4 uPlaneShadow; // xyz: shadow center on ground, w: shadow radius (0 = inactive)

float lineMask(float dist, float halfWidth, float aa) {
  return 1.0 - ss(halfWidth - aa, halfWidth + aa, abs(dist));
}

void main() {
  vec3 V = uCamPos - vWorldPos;
  float dist = length(V);
  vec3 vd = V / max(dist, 1e-4);
  vec3 N = normalize(vNormal);

  vec3 alb = vColor;
  float specMask = 0.0;
  float u = vMeta.x;
  float s = vMeta.y;
  float code = vMeta.z;

  if (code < -0.5) {
    // Procedural River / Canyon / Coastal Ocean Water
    vec2 wuv = vWorldPos.xz * 0.14;
    float w1 = sin(wuv.x * 2.3 + uEnvParams.z * 1.6 + sin(wuv.y * 1.4)) * 0.5;
    float w2 = cos(wuv.y * 3.1 - uEnvParams.z * 1.25 + wuv.x * 0.9) * 0.5;
    N = normalize(vec3((w1 - w2) * 0.16, 1.0, (w1 + w2) * 0.16));
    float fres = pow(1.0 - sat(dot(N, vd)), 4.0);
    float crest = ss(0.36, 0.48, w1 * 0.5 + w2 * 0.5 + 0.25);
    alb = mix(vColor, uFogCol * 0.9 + vec3(0.06, 0.12, 0.16), fres * 0.65);
    alb = mix(alb, vec3(0.86, 0.92, 0.95), crest * 0.22);
    specMask = 0.85;
  } else if (code >= 1.95) {
    // Crowned Asphalt Road Surface + Dynamic 2 / 3 / 6 Lane Markings
    float laneBlend = clamp(code - 2.0, 0.0, 2.0);
    float w2 = sat(1.0 - laneBlend);
    float w3 = sat(1.0 - abs(laneBlend - 1.0));
    float w6 = sat(laneBlend - 1.0);

    float grain = vn2(vec2(u * 3.2, s * 1.4));
    float wear = exp(-pow((abs(u) - 1.85) * 1.4, 2.0)) + w6 * exp(-pow((abs(u) - 6.4) * 1.2, 2.0));
    alb = vColor * (0.88 + 0.18 * grain) + vec3(0.028) * sat(wear);

    // Wetness darkens diffuse asphalt and boosts specular sky sheen
    alb *= mix(1.0, 0.56, uEnvParams.y);
    specMask = 0.08 + uEnvParams.y * 0.78;

    float aa = clamp(dist * 0.0022, 0.018, 0.14);
    float dash = ss(0.46, 0.50, fract(s / 9.0)) * ss(0.86, 0.82, fract(s / 9.0));
    vec3 yellowPaint = vec3(0.95, 0.74, 0.16);
    vec3 whitePaint = vec3(0.90, 0.92, 0.94);

    float yellowM = 0.0;
    float whiteM = 0.0;

    // 2-Lane markings (center dashed yellow at 0, solid white edges at +-3.52)
    if (w2 > 0.001) {
      yellowM += w2 * lineMask(u, 0.075, aa) * dash;
      whiteM += w2 * lineMask(abs(u) - 3.52, 0.075, aa);
    }
    // 3-Lane markings (solid yellow oncoming divider at -1.85, dashed white forward divider at +1.75, white edges at +-5.35)
    if (w3 > 0.001) {
      yellowM += w3 * lineMask(u + 1.85, 0.085, aa);
      whiteM += w3 * lineMask(u - 1.75, 0.075, aa) * dash;
      whiteM += w3 * lineMask(abs(u) - 5.35, 0.08, aa);
    }
    // 6-Lane Interstate markings (yellow inner lines at +-0.88, dashed white at +-4.40 & +-7.92, outer white at +-11.45)
    if (w6 > 0.001) {
      yellowM += w6 * lineMask(abs(u) - 0.88, 0.08, aa);
      whiteM += w6 * (lineMask(abs(u) - 4.40, 0.075, aa) + lineMask(abs(u) - 7.92, 0.075, aa)) * dash;
      whiteM += w6 * lineMask(abs(u) - 11.45, 0.085, aa);
    }

    alb = mix(alb, yellowPaint, sat(yellowM) * 0.92);
    alb = mix(alb, whitePaint, sat(whiteM) * 0.92);
  } else {
    // Terrain & Gravel Shoulder macro texture
    float macro = vn2(vWorldPos.xz * 0.16) * 0.65 + vn2(vWorldPos.xz * 0.62) * 0.35;
    alb = vColor * (0.80 + 0.38 * macro);
    alb *= mix(1.0, 0.76, uEnvParams.y);
  }

  // Analytical directional sun/moon + hemisphere ambient
  float ndl = sat(dot(N, uSunDir) * 0.82 + 0.18);
  vec3 hemi = uAmbCol * (0.55 + 0.45 * N.y);
  vec3 lit = alb * (uSunCol * ndl + hemi);

  // Daytime low-flying aircraft sweeping ground shadow
  if (uPlaneShadow.w > 0.5) {
    vec2 pd = (vWorldPos.xz - uPlaneShadow.xz) / uPlaneShadow.w;
    float sh = 1.0 - 0.52 * exp(-dot(pd, pd) * 2.2);
    lit *= sh;
  }

  // Specular sun / sky reflection on water & wet road
  if (specMask > 0.01) {
    vec3 H = normalize(vd + uSunDir);
    float spec = pow(sat(dot(N, H)), mix(18.0, 64.0, specMask)) * specMask;
    float fres = pow(1.0 - sat(dot(N, vd)), 3.5) * specMask;
    lit += uSunCol * spec * 0.55 + uFogCol * fres * 0.38;
  }

  // Projected Jeep Dual Headlights on road & roadside at dusk/night/fog
  if (uHeadlightStrength > 0.01) {
    vec3 toP = vWorldPos - uJeepLightPos;
    float fwd = dot(toP, uJeepLightDir);
    if (fwd > 0.5 && fwd < 82.0) {
      vec3 latVec = toP - uJeepLightDir * fwd;
      float coneR = 0.85 + fwd * 0.24;
      float spread = exp(-dot(latVec, latVec) / (coneR * coneR));
      float atten = ss(82.0, 6.0, fwd) * ss(0.4, 2.5, fwd);
      vec3 beamCol = vec3(1.0, 0.93, 0.78) * uHeadlightStrength * spread * atten * 1.45;
      lit += alb * beamCol + beamCol * specMask * 0.22;
    }
  }

  // Analytical exponential horizon fog
  float fogF = 1.0 - exp(-uEnvParams.x * dist);
  vec3 finalCol = mix(lit, uFogCol, sat(fogF));
  fragColor = vec4(acesTone(finalCol), 1.0);
}
`;

const INST_VS = `#version 300 es
${GLSL_COMMON}
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNrm;
layout(location = 2) in vec3 aCol;
layout(location = 3) in float aAux;

// Per-instance attributes
layout(location = 4) in vec4 iPosScale; // xyz: pos, w: uniform scale
layout(location = 5) in vec4 iRotSeed;  // x: yaw, y: heightScale, z: seed, w: extra (spin/strobe/roll)
layout(location = 6) in vec4 iTintMode; // rgb: tint, a: rigMode (0=world, 1=cockpit, 2=cockpit-wheel, 3=cockpit-wiper)

uniform mat4 uViewProj;
uniform mat4 uCockpitVP;
uniform float uTime;

out vec3 vWorldPos;
out vec3 vLocalPos;
out vec3 vNormal;
out vec3 vColor;
flat out float vAux;
flat out float vSeed;
flat out float vExtra;
flat out vec4 vTintMode;

void main() {
  vec3 lp = aPos;
  vec3 ln = aNrm;
  float mode = iTintMode.a;

  // Wind turbine rotor spin around local hub (0, 14.2, 0.95)
  if (abs(aAux - 2.0) < 0.2) {
    float ang = uTime * 2.1 + iRotSeed.z * 6.2831853;
    float ca = cos(ang), sa = sin(ang);
    vec2 d = lp.xy - vec2(0.0, 14.2);
    lp.xy = vec2(ca * d.x - sa * d.y, sa * d.x + ca * d.y) + vec2(0.0, 14.2);
    ln.xy = vec2(ca * ln.x - sa * ln.y, sa * ln.x + ca * ln.y);
  }

  // Steering wheel & windshield wiper Z-rotation in local XY plane + slight column tilt
  if (mode > 1.5) {
    float ang = iRotSeed.w;
    float ca = cos(ang), sa = sin(ang);
    lp.xy = vec2(ca * lp.x - sa * lp.y, sa * lp.x + ca * lp.y);
    ln.xy = vec2(ca * ln.x - sa * ln.y, sa * ln.x + ca * ln.y);
    if (mode < 2.5) {
      // Steering column 22-deg upward tilt toward driver
      float ct = 0.927, st = -0.374;
      lp.yz = vec2(ct * lp.y - st * lp.z, st * lp.y + ct * lp.z);
      ln.yz = vec2(ct * ln.y - st * ln.z, st * ln.y + ct * ln.z);
    } else {
      // Wiper sweep aligned with 55.6-deg raked 2022+ JL windshield plane
      float ct = 0.825, st = 0.565;
      lp.yz = vec2(ct * lp.y - st * lp.z, st * lp.y + ct * lp.z);
      ln.yz = vec2(ct * ln.y - st * ln.z, st * ln.y + ct * ln.z);
    }
  }

  // Non-uniform Y scale support via iRotSeed.y
  lp.x *= iPosScale.w;
  lp.y *= iPosScale.w * max(iRotSeed.y, 0.01);
  lp.z *= iPosScale.w;

  // Foliage sway in breeze
  if (abs(aAux - 1.0) < 0.2 && mode < 0.5) {
    float sw = sin(uTime * 1.65 + iPosScale.x * 0.21 + iPosScale.z * 0.17 + iRotSeed.z * 6.2) * 0.08 * max(lp.y, 0.0);
    lp.x += sw;
  }

  float cy = cos(iRotSeed.x);
  float sy = sin(iRotSeed.x);
  vec3 wp = vec3(cy * lp.x + sy * lp.z, lp.y, -sy * lp.x + cy * lp.z) + iPosScale.xyz;
  vec3 wn = normalize(vec3(cy * ln.x + sy * ln.z, ln.y, -sy * ln.x + cy * ln.z));

  vWorldPos = wp;
  vLocalPos = aPos;
  vNormal = wn;
  vColor = aCol;
  vAux = aAux;
  vSeed = iRotSeed.z;
  vExtra = iRotSeed.w;
  vTintMode = iTintMode;

  if (mode > 0.5) {
    gl_Position = uCockpitVP * vec4(wp, 1.0);
  } else {
    gl_Position = uViewProj * vec4(wp, 1.0);
  }
}
`;

const INST_FS = `#version 300 es
${GLSL_COMMON}
in vec3 vWorldPos;
in vec3 vLocalPos;
in vec3 vNormal;
in vec3 vColor;
flat in float vAux;
flat in float vSeed;
flat in float vExtra;
flat in vec4 vTintMode;
out vec4 fragColor;

uniform vec3 uCamPos;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uAmbCol;
uniform vec3 uFogCol;
uniform vec4 uEnvParams; // x: fogDensity, y: wetness, z: time, w: nightFactor
uniform vec3 uJeepColor;
uniform vec3 uJeepLightPos;
uniform vec3 uJeepLightDir;
uniform float uHeadlightStrength;
uniform vec4 uCockpitState; // x: blinker (-1=L, 0=off, +1=R), y: blinkerPulse, z: policeRed, w: policeBlue
uniform vec4 uDashReadout;  // x: speedInt, y: isKmh (1.0=KMH, 0.0=MPH), z: unused, w: unused

float segBar(vec2 p, vec2 a, vec2 b, float th) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return 1.0 - ss(th * 0.68, th * 1.22, length(pa - ba * h));
}

float seg7Digit(vec2 uv, int d) {
  if (d < 0 || d > 9) return 0.0;
  vec2 p = vec2(uv.x - (uv.y - 0.5) * 0.07, uv.y);
  if (p.x < -0.08 || p.x > 1.08 || p.y < -0.06 || p.y > 1.06) return 0.0;
  const int masks[10] = int[10](63, 6, 91, 79, 102, 109, 125, 7, 127, 111);
  int m = masks[d];
  float th = 0.094;
  float v = 0.0;
  if ((m & 1) != 0)  v = max(v, segBar(p, vec2(0.20, 0.90), vec2(0.80, 0.90), th));
  if ((m & 2) != 0)  v = max(v, segBar(p, vec2(0.84, 0.53), vec2(0.84, 0.86), th));
  if ((m & 4) != 0)  v = max(v, segBar(p, vec2(0.84, 0.14), vec2(0.84, 0.47), th));
  if ((m & 8) != 0)  v = max(v, segBar(p, vec2(0.20, 0.10), vec2(0.80, 0.10), th));
  if ((m & 16) != 0) v = max(v, segBar(p, vec2(0.16, 0.14), vec2(0.16, 0.47), th));
  if ((m & 32) != 0) v = max(v, segBar(p, vec2(0.16, 0.53), vec2(0.16, 0.86), th));
  if ((m & 64) != 0) v = max(v, segBar(p, vec2(0.21, 0.50), vec2(0.79, 0.50), th));
  return v;
}

float turnArrowShape(vec2 q) {
  if (abs(q.x) > 1.05 || abs(q.y) > 1.05) return 0.0;
  float ay = abs(q.y);
  float stem = (1.0 - ss(-0.04, 0.09, ay - 0.34)) * ss(-0.86, -0.76, q.x) * (1.0 - ss(0.06, 0.16, q.x));
  float headEdge = (0.88 - q.x) * 0.96;
  float head = (1.0 - ss(-0.05, 0.09, ay - headEdge)) * ss(-0.04, 0.06, q.x) * (1.0 - ss(0.84, 0.92, q.x));
  return sat(max(stem, head));
}

float glyph3x5(vec2 uv, int bits) {
  if (uv.x < 0.0 || uv.x >= 1.0 || uv.y < 0.0 || uv.y >= 1.0) return 0.0;
  int cx = clamp(int(floor(uv.x * 3.0)), 0, 2);
  int cy = clamp(int(floor(uv.y * 5.0)), 0, 4);
  return ((bits >> (cy * 3 + cx)) & 1) != 0 ? 1.0 : 0.0;
}

void main() {
  bool isCockpit = vTintMode.a > 0.5;
  vec3 N = normalize(vNormal);
  vec3 alb = vColor;
  vec3 emi = vec3(0.0);
  float gloss = 0.06;

  // Material decoding via vAux
  if (abs(vAux - 5.0) < 0.2) {
    // Tinted vehicle / urban shop / bridge steel
    alb = vColor * vTintMode.rgb;
    gloss = 0.48;
  } else if (abs(vAux - 10.0) < 0.2) {
    // Jeep exterior painted hood & inner JL windshield surround
    alb = vColor * uJeepColor;
    gloss = 0.42;
  } else if (abs(vAux - 12.0) < 0.2) {
    // Satin-molded 2022+ JL interior bolster, grab handle & rugged mirror shell
    alb = vColor * vTintMode.rgb;
    gloss = 0.30;
  } else if (abs(vAux - 14.0) < 0.2) {
    // Dark cabin glass
    alb = vColor;
    gloss = 0.72;
  } else if (abs(vAux - 3.0) < 0.2) {
    // Procedural skyscraper / shop / barn / streetlight windows
    alb = vColor * vTintMode.rgb;
    float nightGlow = sat(uEnvParams.w * 1.25 + uEnvParams.x * 8.0 - 0.12);
    if (vColor.r < 0.65 && abs(vNormal.y) < 0.4) {
      // Skyscraper procedural window grid (with dark ground-level lobby band below y=1.6m)
      vec2 wuv = vec2((vLocalPos.x + vLocalPos.z) * 0.85, vLocalPos.y * 0.62);
      vec2 cell = floor(wuv);
      vec2 f = fract(wuv);
      float upperFloors = step(1.6, vLocalPos.y);
      float frame = step(0.18, f.x) * step(f.x, 0.84) * step(0.22, f.y) * step(f.y, 0.82) * upperFloors;
      float roomHash = h21(cell + floor(vSeed * 97.0));
      float roomOn = step(0.42, roomHash) * nightGlow;
      vec3 winTint = mix(vec3(1.0, 0.86, 0.58), vec3(0.62, 0.86, 1.0), step(0.74, roomHash));
      alb = mix(alb * 0.42, alb * 0.85, frame);
      emi = winTint * frame * roomOn * 1.55;
      gloss = 0.55;
    } else if (vColor.r >= 0.65) {
      emi = vColor * nightGlow * 1.65;
    }
  } else if (abs(vAux - 4.0) < 0.2) {
    // Neon accents, highway signs, beacons
    alb = vColor * vTintMode.rgb;
    float boost = mix(0.22, 1.35, sat(uEnvParams.w * 1.2));
    emi = alb * boost;
  } else if (abs(vAux - 6.0) < 0.2) {
    // Vehicle headlights
    float hlOn = sat(uHeadlightStrength + vExtra * 0.8);
    emi = vColor * (0.25 + 2.4 * hlOn);
  } else if (abs(vAux - 7.0) < 0.2) {
    // Vehicle taillights
    emi = vColor * (0.65 + 1.85 * sat(uHeadlightStrength + 0.35));
  } else if (abs(vAux - 8.0) < 0.2) {
    // Police lightbar RED pod
    float p = step(0.0, sin(uEnvParams.z * 22.0)) * sat(vExtra);
    emi = vec3(1.0, 0.08, 0.12) * (0.25 + 3.6 * p);
  } else if (abs(vAux - 9.0) < 0.2) {
    // Police lightbar BLUE pod
    float p = step(0.0, -sin(uEnvParams.z * 22.0)) * sat(vExtra);
    emi = vec3(0.12, 0.42, 1.0) * (0.25 + 3.6 * p);
  } else if (abs(vAux - 11.0) < 0.2) {
    // Jeep Digital OLED Cluster: Turn-Signal Arrows + Centered Digital Speedometer (MPH/KMH)
    vec2 uv = vColor.rg;
    float dashLum = mix(1.90, 1.12, sat(uEnvParams.w));
    gloss = 0.02;
    alb = vec3(0.012, 0.018, 0.028);

    // Subtle inner screen border & horizontal header rule
    float border = 1.0 - ss(0.015, 0.035, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
    float topRule = (1.0 - ss(0.004, 0.012, abs(uv.y - 0.655))) * step(0.08, uv.x) * step(uv.x, 0.92);
    emi += vec3(0.10, 0.22, 0.30) * (border * 0.22 + topRule * 0.32) * dashLum;

    // 1. Top-Left & Top-Right Turn-Signal Arrow Telltales (100% inside open wheel arc!)
    float leftOn = step(uCockpitState.x, -0.5) * uCockpitState.y;
    float rightOn = step(0.5, uCockpitState.x) * uCockpitState.y;
    vec2 qL = vec2((0.185 - uv.x) / 0.082, (uv.y - 0.805) / 0.118);
    vec2 qR = vec2((uv.x - 0.815) / 0.082, (uv.y - 0.805) / 0.118);
    float arrL = turnArrowShape(qL);
    float arrR = turnArrowShape(qR);
    emi += vec3(0.04, 0.16, 0.07) * (arrL + arrR) * 0.45;
    emi += vec3(0.16, 1.0, 0.36) * (arrL * leftOn + arrR * rightOn) * (dashLum * 1.55);
    // Soft emerald peripheral glow when blinker is active
    emi += vec3(0.08, 0.55, 0.20) * exp(-dot(qL, qL) * 0.45) * leftOn * 0.35 * dashLum;
    emi += vec3(0.08, 0.55, 0.20) * exp(-dot(qR, qR) * 0.45) * rightOn * 0.35 * dashLum;

    // 2. Top-Center MPH / KMH Unit Micro-Badge (centered at uv.x = 0.50)
    bool isKmh = uDashReadout.y >= 0.5;
    float uGlyphY = (uv.y - 0.72) / 0.17;
    float g0 = glyph3x5(vec2((uv.x - 0.416) / 0.048, uGlyphY), isKmh ? 23277 : 24429); // K or M
    float g1 = glyph3x5(vec2((uv.x - 0.476) / 0.048, uGlyphY), isKmh ? 24429 : 31689); // M or P
    float g2 = glyph3x5(vec2((uv.x - 0.536) / 0.048, uGlyphY), 23533);                 // H
    emi += vec3(0.38, 0.78, 0.92) * max(g0, max(g1, g2)) * 0.65 * dashLum;

    // 3. Centered Digital Speedometer (1-3 dynamically centered 7-segment digits)
    int spd = clamp(int(floor(uDashReadout.x + 0.5)), 0, 199);
    float digY = (uv.y - 0.08) / 0.52;
    float digW = 0.106;
    float digStep = 0.124;
    float spdMask = 0.0;
    if (spd >= 100) {
      float x0 = 0.5 - (2.0 * digStep + digW) * 0.5;
      spdMask = max(spdMask, seg7Digit(vec2((uv.x - x0) / digW, digY), spd / 100));
      spdMask = max(spdMask, seg7Digit(vec2((uv.x - (x0 + digStep)) / digW, digY), (spd / 10) % 10));
      spdMask = max(spdMask, seg7Digit(vec2((uv.x - (x0 + 2.0 * digStep)) / digW, digY), spd % 10));
    } else if (spd >= 10) {
      float x0 = 0.5 - (digStep + digW) * 0.5;
      spdMask = max(spdMask, seg7Digit(vec2((uv.x - x0) / digW, digY), spd / 10));
      spdMask = max(spdMask, seg7Digit(vec2((uv.x - (x0 + digStep)) / digW, digY), spd % 10));
    } else {
      float x0 = 0.5 - digW * 0.5;
      spdMask = max(spdMask, seg7Digit(vec2((uv.x - x0) / digW, digY), spd));
    }
    emi += vec3(0.36, 0.93, 1.0) * (spdMask * 1.18) * dashLum;
  } else {
    alb = vColor * vTintMode.rgb;
  }

  vec3 sunDirLocal = isCockpit ? normalize(vec3(0.25, 0.78, 0.45)) : uSunDir;
  vec3 viewPos = isCockpit ? vec3(0.0) : uCamPos;
  vec3 V = viewPos - vWorldPos;
  float dist = length(V);
  vec3 vd = V / max(dist, 1e-4);

  float ndl = sat(dot(N, sunDirLocal) * 0.75 + 0.25);
  vec3 hemi = uAmbCol * (0.5 + 0.5 * N.y);
  if (isCockpit) {
    // Keep cockpit silhouette readable yet softly lit by current sky & police strobes
    hemi = max(hemi * 0.85, vec3(0.035, 0.04, 0.052));
  }
  vec3 lit = alb * (uSunCol * ndl * (isCockpit ? 0.62 : 1.0) + hemi) + emi;

  if (gloss > 0.05) {
    vec3 H = normalize(vd + sunDirLocal);
    float sp = pow(sat(dot(N, H)), mix(14.0, 48.0, gloss)) * gloss;
    float fr = pow(1.0 - sat(dot(N, vd)), 3.0) * gloss;
    lit += uSunCol * sp * 0.42 + uFogCol * fr * 0.28;
  }

  if (isCockpit) {
    // Police chase strobe bounce illumination on cabin pillars, dash, and hood!
    lit += alb * (vec3(1.0, 0.12, 0.16) * uCockpitState.z + vec3(0.14, 0.42, 1.0) * uCockpitState.w) * 1.15;
    fragColor = vec4(acesTone(lit), 1.0);
    return;
  }

  // Projected Jeep headlights on world props & traffic ahead
  if (uHeadlightStrength > 0.01) {
    vec3 toP = vWorldPos - uJeepLightPos;
    float fwd = dot(toP, uJeepLightDir);
    if (fwd > 0.8 && fwd < 75.0) {
      vec3 latVec = toP - uJeepLightDir * fwd;
      float coneR = 1.0 + fwd * 0.23;
      float spread = exp(-dot(latVec, latVec) / (coneR * coneR));
      float atten = ss(75.0, 5.0, fwd);
      lit += alb * vec3(1.0, 0.93, 0.78) * (uHeadlightStrength * spread * atten * 1.25);
    }
  }

  float fogF = 1.0 - exp(-uEnvParams.x * dist);
  vec3 finalCol = mix(lit, uFogCol, sat(fogF));
  fragColor = vec4(acesTone(finalCol), 1.0);
}
`;

const MIRROR_VS = `#version 300 es
${GLSL_COMMON}
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNrm;
layout(location = 2) in vec3 aCol; // r,g = UV [0,1]
layout(location = 3) in float aAux; // 0 = rear, 1 = side

uniform mat4 uCockpitVP;

out vec2 vUv;
flat out float vMirrorId;

void main() {
  vUv = aCol.rg;
  vMirrorId = aAux;
  gl_Position = uCockpitVP * vec4(aPos, 1.0);
}
`;

const MIRROR_FS = `#version 300 es
${GLSL_COMMON}
in vec2 vUv;
flat in float vMirrorId;
out vec4 fragColor;

uniform vec3 uSkyTop;
uniform vec3 uSkyMid;
uniform vec3 uFogCol;
uniform vec4 uMirrorState; // x: scrollS, y: roadLuma, z: policeRed, w: policeBlue
uniform vec4 uMirrorDots[6]; // xy: uv, z: intensity, w: type (0=white, 1=red, 2=police)

void main() {
  float horizon = vMirrorId > 0.5 ? 0.50 : 0.46;
  vec3 col;
  if (vUv.y >= horizon) {
    float t = sat((vUv.y - horizon) / (1.0 - horizon));
    col = mix(uFogCol, mix(uSkyMid, uSkyTop, t * 0.75), pow(t, 0.65));
  } else {
    float d = sat((horizon - vUv.y) / horizon);
    vec3 roadCol = vec3(0.11, 0.12, 0.14) * uMirrorState.y + uFogCol * 0.22;
    // Perspective receding center line hint in mirror
    float perspX = (vUv.x - (vMirrorId > 0.5 ? 0.72 : 0.5)) / max(d, 0.08);
    float dash = step(0.45, fract(uMirrorState.x * 0.12 + 1.1 / max(d + 0.12, 0.12)));
    float line = (1.0 - ss(0.03, 0.08, abs(perspX))) * dash * ss(0.05, 0.35, d);
    roadCol = mix(roadCol, vec3(0.75, 0.62, 0.22) * uMirrorState.y, line * 0.55);
    col = mix(uFogCol, roadCol, pow(d, 0.45));
  }

  // Lightweight shader traffic light dots (headlights / taillights / cruiser)
  for (int i = 0; i < 6; i++) {
    vec4 dotData = uMirrorDots[i];
    if (dotData.z > 0.01) {
      vec2 dv = (vUv - dotData.xy) * vec2(vMirrorId > 0.5 ? 1.0 : 2.6, 1.0);
      float g = exp(-dot(dv, dv) * 260.0) * dotData.z;
      vec3 dc = dotData.w < 0.5
        ? vec3(1.0, 0.96, 0.84)
        : (dotData.w < 1.5 ? vec3(1.0, 0.16, 0.14) : vec3(0.4, 0.6, 1.0));
      col += dc * g * 1.6;
    }
  }

  // Police Chase Stage 1 flashing red/blue mirror glare
  col += vec3(1.0, 0.10, 0.14) * uMirrorState.z * (0.45 + 0.55 * (1.0 - vUv.x));
  col += vec3(0.12, 0.45, 1.0) * uMirrorState.w * (0.45 + 0.55 * vUv.x);

  // Subtle mirror glass bevel & tint
  vec2 edge = abs(vUv - 0.5) * 2.0;
  float vig = 1.0 - 0.28 * pow(max(edge.x, edge.y), 4.0);
  fragColor = vec4(acesTone(col * vig * vec3(0.92, 0.96, 1.0)), 1.0);
}
`;

const FX_VS = `#version 300 es
${GLSL_COMMON}
layout(location = 0) in vec3 aPos;
layout(location = 2) in vec3 aCol; // r,g = quad uv [-1,1], b = cone fade

layout(location = 4) in vec4 iPosScale; // xyz: center, w: scaleX
layout(location = 5) in vec4 iRotSeed;  // x: yaw/angle, y: scaleY/scaleZ, z: alpha, w: fxType
layout(location = 6) in vec4 iTintMode; // rgb: color, a: rigSpace (0=world, 1=billboard-world, 2=cockpit-rig)

uniform mat4 uViewProj;
uniform mat4 uCockpitVP;
uniform vec3 uCamRight;
uniform vec3 uCamUp;

out vec3 vWorldPos;
out vec3 vUvFade;
flat out float vAlpha;
flat out float vFxType;
flat out vec3 vTint;

void main() {
  float space = iTintMode.a;
  vec3 wp;
  if (abs(space - 1.0) < 0.2) {
    // Camera-aligned billboard in world space (flares, rain streaks)
    float ca = cos(iRotSeed.x), sa = sin(iRotSeed.x);
    vec2 q = aPos.xy * vec2(iPosScale.w, iRotSeed.y);
    vec2 rq = vec2(ca * q.x - sa * q.y, sa * q.x + ca * q.y);
    wp = iPosScale.xyz + uCamRight * rq.x + uCamUp * rq.y;
    vWorldPos = wp;
    gl_Position = uViewProj * vec4(wp, 1.0);
  } else if (space > 2.5) {
    // Eye-locked full-screen NDC quad (drowsy highway blink)
    vWorldPos = vec3(0.0);
    gl_Position = vec4(aPos.xy * 2.02, -0.98, 1.0);
  } else if (space > 1.5) {
    // Cockpit rig space (windshield droplets & Jeep headlight cones)
    vec3 lp = vec3(aPos.x * iPosScale.w, aPos.y * iPosScale.w, aPos.z * iRotSeed.y);
    float cy = cos(iRotSeed.x), sy = sin(iRotSeed.x);
    wp = vec3(cy * lp.x + sy * lp.z, lp.y, -sy * lp.x + cy * lp.z) + iPosScale.xyz;
    vWorldPos = wp;
    gl_Position = uCockpitVP * vec4(wp, 1.0);
  } else {
    // Ground-aligned XZ quad / world cone
    vec3 lp = vec3(aPos.x * iPosScale.w, aPos.y, aPos.z * iRotSeed.y);
    float cy = cos(iRotSeed.x), sy = sin(iRotSeed.x);
    wp = vec3(cy * lp.x + sy * lp.z, lp.y, -sy * lp.x + cy * lp.z) + iPosScale.xyz;
    vWorldPos = wp;
    gl_Position = uViewProj * vec4(wp, 1.0);
  }

  vUvFade = aCol;
  vAlpha = iRotSeed.z;
  vFxType = iRotSeed.w;
  vTint = iTintMode.rgb;
}
`;

const FX_FS = `#version 300 es
${GLSL_COMMON}
in vec3 vWorldPos;
in vec3 vUvFade;
flat in float vAlpha;
flat in float vFxType;
flat in vec3 vTint;
out vec4 fragColor;

uniform vec3 uCamPos;
uniform vec3 uFogCol;
uniform vec3 uSkyMid;
uniform float uFogDensity;

void main() {
  vec2 uv = vUvFade.xy;
  float r2 = dot(uv, uv);
  float dist = length(vWorldPos - uCamPos);
  float fogVis = exp(-uFogDensity * dist);

  if (vFxType < 0.5) {
    // 0: Soft Vehicle Blob Shadow
    float a = (1.0 - ss(0.18, 1.0, r2)) * vAlpha * fogVis;
    fragColor = vec4(0.01, 0.015, 0.025, a);
  } else if (vFxType < 1.5) {
    // 1: Road Pothole (cracked dark depression + rim)
    float wob = r2 + 0.18 * sin(uv.x * 5.0 + uv.y * 3.0);
    if (wob > 1.0) discard;
    float rim = ss(0.55, 0.85, wob) * (1.0 - ss(0.85, 1.0, wob));
    vec3 c = mix(vec3(0.035, 0.035, 0.04), vec3(0.24, 0.23, 0.22), rim);
    c = mix(uFogCol, c, fogVis);
    fragColor = vec4(acesTone(c), (1.0 - ss(0.82, 1.0, wob)) * vAlpha);
  } else if (vFxType < 2.5) {
    // 2: Glossy Road Puddle reflecting sky
    float wob = r2 + 0.15 * cos(uv.x * 4.2 - uv.y * 3.6);
    if (wob > 1.0) discard;
    vec3 refl = mix(uSkyMid * 0.85, uFogCol * 1.05, 0.45);
    refl = mix(uFogCol, refl, fogVis);
    fragColor = vec4(acesTone(refl), (1.0 - ss(0.75, 1.0, wob)) * vAlpha);
  } else if (vFxType < 3.5) {
    // 3: Diagonal 3D Rain Streak
    float streak = (1.0 - abs(uv.x)) * (1.0 - uv.y * uv.y);
    fragColor = vec4(vTint, sat(streak) * vAlpha * fogVis);
  } else if (vFxType < 4.5) {
    // 4: Windshield Splash Droplet (cockpit rig space)
    if (r2 > 1.0) discard;
    float rim = ss(0.35, 0.92, r2);
    vec3 c = mix(uSkyMid * 0.9, vec3(0.92, 0.96, 1.0), rim * 0.65);
    fragColor = vec4(acesTone(c), (0.28 + 0.55 * rim) * (1.0 - ss(0.85, 1.0, r2)) * vAlpha);
  } else if (vFxType < 5.5) {
    // 5: Additive Light Flare (headlights, taillights, streetlights, police strobes)
    float glow = exp(-r2 * 4.2) * (1.0 - ss(0.75, 1.0, r2));
    fragColor = vec4(vTint * glow * vAlpha * fogVis, 1.0);
  } else if (vFxType < 6.5) {
    // 6: Additive Volumetric Headlight / Lighthouse Cone
    float edge = 1.0 - abs(uv.y) * 0.65;
    float axial = vUvFade.z * vUvFade.z;
    fragColor = vec4(vTint * axial * sat(edge) * vAlpha, 1.0);
  } else {
    // 7: Drowsy Nighttime Eyelid Blink Curtain (curved upper + lower lids closing to full blackout)
    float arch = (1.0 - uv.x * uv.x) * 0.14 * (1.0 - vAlpha);
    float upperEdge = mix(1.18, -0.08, vAlpha) + arch;
    float lowerEdge = mix(-1.18, 0.08, vAlpha) - arch;
    float lidMask = max(ss(upperEdge - 0.14, upperEdge + 0.02, uv.y), 1.0 - ss(lowerEdge - 0.02, lowerEdge + 0.14, uv.y));
    float fullShut = ss(0.92, 0.98, vAlpha);
    fragColor = vec4(0.004, 0.005, 0.009, sat(max(lidMask, fullShut)));
  }
}
`;

function compileShader(gl, type, source) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, source);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh) || "Shader compile failure";
    gl.deleteShader(sh);
    throw new Error(info);
  }
  return sh;
}

function createProgram(gl, vsSrc, fsSrc, uniformNames) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog) || "Program link failure";
    gl.deleteProgram(prog);
    throw new Error(info);
  }
  const u = {};
  for (const name of uniformNames) {
    u[name] = gl.getUniformLocation(prog, name) ?? gl.getUniformLocation(prog, `${name}[0]`);
  }
  return { prog, u };
}

/* -------------------------------------------------------------------------- */
/* Zero-GC Simulation & Raw WebGL 2 Roadtrip Engine                           */
/* -------------------------------------------------------------------------- */

const BIOME_KEYS = ["forest", "country", "tropics", "coast", "urban", "city"];
const BIOME_DEFS = Object.freeze([
  {
    // 0: Forest
    skyTop: [0.13, 0.36, 0.68],
    skyMid: [0.42, 0.64, 0.84],
    fog: [0.68, 0.79, 0.84],
    groundNear: [0.16, 0.30, 0.14],
    groundFar: [0.12, 0.24, 0.13],
    shoulder: [0.34, 0.30, 0.24],
    water: [0.10, 0.32, 0.38],
    curveAmp: 1.0,
    hillAmp: 1.0,
    fogMult: 1.05,
    lanePref: 0.15,
    weatherWeights: [0.42, 0.24, 0.22, 0.12],
  },
  {
    // 1: Country / Farmland
    skyTop: [0.14, 0.40, 0.76],
    skyMid: [0.48, 0.69, 0.89],
    fog: [0.78, 0.83, 0.85],
    groundNear: [0.36, 0.44, 0.18],
    groundFar: [0.48, 0.46, 0.20],
    shoulder: [0.44, 0.39, 0.30],
    water: [0.14, 0.38, 0.48],
    curveAmp: 0.65,
    hillAmp: 1.15,
    fogMult: 0.78,
    lanePref: 0.35,
    weatherWeights: [0.62, 0.12, 0.16, 0.10],
  },
  {
    // 2: Tropics
    skyTop: [0.10, 0.44, 0.72],
    skyMid: [0.44, 0.74, 0.82],
    fog: [0.74, 0.85, 0.82],
    groundNear: [0.15, 0.42, 0.16],
    groundFar: [0.12, 0.34, 0.18],
    shoulder: [0.48, 0.42, 0.31],
    water: [0.08, 0.56, 0.58],
    curveAmp: 0.95,
    hillAmp: 0.9,
    fogMult: 1.12,
    lanePref: 0.25,
    weatherWeights: [0.36, 0.16, 0.30, 0.18],
  },
  {
    // 3: Coast
    skyTop: [0.12, 0.42, 0.78],
    skyMid: [0.48, 0.72, 0.90],
    fog: [0.75, 0.84, 0.89],
    groundNear: [0.34, 0.36, 0.26],
    groundFar: [0.38, 0.36, 0.31],
    shoulder: [0.46, 0.44, 0.40],
    water: [0.07, 0.38, 0.54],
    curveAmp: 0.85,
    hillAmp: 0.55,
    fogMult: 1.08,
    lanePref: 0.4,
    weatherWeights: [0.40, 0.32, 0.18, 0.10],
  },
  {
    // 4: Urban / Suburbs
    skyTop: [0.16, 0.38, 0.70],
    skyMid: [0.50, 0.66, 0.82],
    fog: [0.74, 0.78, 0.82],
    groundNear: [0.28, 0.34, 0.24],
    groundFar: [0.34, 0.36, 0.36],
    shoulder: [0.48, 0.49, 0.51],
    water: [0.12, 0.34, 0.44],
    curveAmp: 0.45,
    hillAmp: 0.4,
    fogMult: 0.92,
    lanePref: 1.25,
    weatherWeights: [0.50, 0.18, 0.20, 0.12],
  },
  {
    // 5: Big City
    skyTop: [0.14, 0.32, 0.64],
    skyMid: [0.46, 0.60, 0.78],
    fog: [0.68, 0.73, 0.80],
    groundNear: [0.30, 0.32, 0.35],
    groundFar: [0.26, 0.28, 0.32],
    shoulder: [0.44, 0.46, 0.49],
    water: [0.10, 0.28, 0.38],
    curveAmp: 0.3,
    hillAmp: 0.2,
    fogMult: 0.96,
    lanePref: 2.0,
    weatherWeights: [0.48, 0.20, 0.20, 0.12],
  },
]);

const VEHICLE_PAINTS = Object.freeze([
  [0.82, 0.84, 0.87],
  [0.18, 0.21, 0.26],
  [0.72, 0.16, 0.15],
  [0.16, 0.36, 0.64],
  [0.22, 0.44, 0.32],
  [0.78, 0.58, 0.20],
  [0.42, 0.45, 0.50],
  [0.88, 0.42, 0.18],
]);

const SHOP_PAINTS = Object.freeze([
  [0.84, 0.74, 0.62],
  [0.68, 0.76, 0.82],
  [0.80, 0.62, 0.56],
  [0.74, 0.78, 0.68],
  [0.86, 0.82, 0.74],
]);

const CHUNK_LEN = 12.0;
const CHUNK_SEGS = 4;
const N_CHUNKS = 30; // 360m road horizon (-36m behind to +324m ahead)
const ROAD_COLS = 11; // Cross-section vertices across terrain, water, shoulder, crowned road
const VERTS_PER_CHUNK = (CHUNK_SEGS + 1) * ROAD_COLS;
const IDX_PER_CHUNK = CHUNK_SEGS * (ROAD_COLS - 1) * 6;
const MAX_PROPS_PER_CHUNK = 26;
const MAX_TOTAL_PROPS = N_CHUNKS * MAX_PROPS_PER_CHUNK;
const MAX_INST_BATCH = 900;
const MAX_TRAFFIC = 28;
const TWO_LANE_PASS_CHANCE = 0.075; // 7.5% chance per encountered slower car on single-lane roads
const MAX_RAIN = 320;
const MAX_SPLASH = 44;
const MAX_HAZARDS = 12;

class RoadtripEngine {
  constructor(gl) {
    this.gl = gl;
    this.atlas = buildMeshAtlas(gl);

    this.progSky = createProgram(gl, SKY_VS, SKY_FS, [
      "uCamFwd", "uCamRight", "uCamUp", "uTanHalfFov",
      "uSkyTop", "uSkyMid", "uFogCol", "uSunDir", "uSunCol", "uSkyParams",
    ]);
    this.progRoad = createProgram(gl, ROAD_VS, ROAD_FS, [
      "uViewProj", "uCamPos", "uSunDir", "uSunCol", "uAmbCol", "uFogCol",
      "uEnvParams", "uJeepLightPos", "uJeepLightDir", "uHeadlightStrength", "uPlaneShadow",
    ]);
    this.progInst = createProgram(gl, INST_VS, INST_FS, [
      "uViewProj", "uCockpitVP", "uTime", "uCamPos", "uSunDir", "uSunCol",
      "uAmbCol", "uFogCol", "uEnvParams", "uJeepColor",
      "uJeepLightPos", "uJeepLightDir", "uHeadlightStrength", "uCockpitState", "uDashReadout",
    ]);
    this.progMirror = createProgram(gl, MIRROR_VS, MIRROR_FS, [
      "uCockpitVP", "uSkyTop", "uSkyMid", "uFogCol", "uMirrorState", "uMirrorDots",
    ]);
    this.progFx = createProgram(gl, FX_VS, FX_FS, [
      "uViewProj", "uCockpitVP", "uCamRight", "uCamUp",
      "uCamPos", "uFogCol", "uSkyMid", "uFogDensity",
    ]);

    this._initBuffersAndVAOs();
    this._initPoolsAndState();
  }

  _initBuffersAndVAOs() {
    const gl = this.gl;

    // 1. Empty VAO for fullscreen sky triangle
    this.vaoSky = gl.createVertexArray();

    // 2. Pre-allocated Road/Terrain/Water Chunk Ring VBO & Static IBO
    this.roadVertScratch = new Float32Array(VERTS_PER_CHUNK * 12);
    this.roadVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.roadVbo);
    gl.bufferData(gl.ARRAY_BUFFER, N_CHUNKS * VERTS_PER_CHUNK * 12 * 4, gl.DYNAMIC_DRAW);

    const roadIdx = new Uint32Array(N_CHUNKS * IDX_PER_CHUNK);
    let io = 0;
    for (let c = 0; c < N_CHUNKS; c++) {
      const base = c * VERTS_PER_CHUNK;
      for (let r = 0; r < CHUNK_SEGS; r++) {
        for (let k = 0; k < ROAD_COLS - 1; k++) {
          const a = base + r * ROAD_COLS + k;
          const b = a + 1;
          const d = a + ROAD_COLS;
          const e = d + 1;
          roadIdx[io++] = a;
          roadIdx[io++] = b;
          roadIdx[io++] = e;
          roadIdx[io++] = a;
          roadIdx[io++] = e;
          roadIdx[io++] = d;
        }
      }
    }
    this.roadIbo = gl.createBuffer();
    this.roadIndexCount = roadIdx.length;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.roadIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, roadIdx, gl.STATIC_DRAW);

    this.vaoRoad = gl.createVertexArray();
    gl.bindVertexArray(this.vaoRoad);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.roadVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 48, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 48, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 48, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 3, gl.FLOAT, false, 48, 36);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.roadIbo);

    // 3. Shared Instanced Mesh VAO (Static Atlas + Dynamic 12-float Instance Stream)
    this.instScratch = new Float32Array(MAX_INST_BATCH * 12);
    this.instVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.instScratch.byteLength, gl.DYNAMIC_DRAW);

    this.vaoInst = gl.createVertexArray();
    gl.bindVertexArray(this.vaoInst);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.atlas.vbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 40, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 40, 36);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.instVbo);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 48, 0);
    gl.vertexAttribDivisor(4, 1);
    gl.enableVertexAttribArray(5);
    gl.vertexAttribPointer(5, 4, gl.FLOAT, false, 48, 16);
    gl.vertexAttribDivisor(5, 1);
    gl.enableVertexAttribArray(6);
    gl.vertexAttribPointer(6, 4, gl.FLOAT, false, 48, 32);
    gl.vertexAttribDivisor(6, 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.atlas.ibo);

    // 4. Mirror VAO (binds static atlas only)
    this.vaoMirror = gl.createVertexArray();
    gl.bindVertexArray(this.vaoMirror);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.atlas.vbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 40, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 40, 36);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.atlas.ibo);

    gl.bindVertexArray(null);
  }

  _initPoolsAndState() {
    // Scratch matrices & uniform vectors (zero per-frame heap allocations)
    this.matProj = new Float32Array(16);
    this.matView = new Float32Array(16);
    this.matVP = new Float32Array(16);
    this.matCockpitView = new Float32Array(16);
    this.matCockpitVP = new Float32Array(16);

    this.camPos = new Float32Array(3);
    this.camFwd = new Float32Array([0, 0, -1]);
    this.camRight = new Float32Array([1, 0, 0]);
    this.camUp = new Float32Array([0, 1, 0]);
    this.tanHalfFov = new Float32Array([0.85, 0.52]);

    this.skyTop = new Float32Array(3);
    this.skyMid = new Float32Array(3);
    this.fogCol = new Float32Array(3);
    this.sunDir = new Float32Array([0.45, 0.35, -0.82]);
    this.sunCol = new Float32Array([1.2, 0.95, 0.72]);
    this.ambCol = new Float32Array([0.36, 0.44, 0.56]);
    this.jeepColorRgb = new Float32Array([0.306, 0.357, 0.192]);
    this.jeepLightPos = new Float32Array(3);
    this.jeepLightDir = new Float32Array([0, -0.05, -1]);
    this.skyParams = new Float32Array(4);
    this.envParams = new Float32Array(4);
    this.cockpitState = new Float32Array(4);
    this.dashReadout = new Float32Array([54, 0, 0, 0]);
    this.mirrorState = new Float32Array(4);
    this.mirrorDots = new Float32Array(24); // 6 * vec4
    this.planeShadow = new Float32Array(4);
    this.spineTmp = new Float32Array(6); // [rx, y, rz, tx, tz, halfW]
    this.spineTmp2 = new Float32Array(6);

    // Spatial Biome state (-1 = auto random-start 3-5 min progression along s, 0..5 = pinned biome)
    this.pinnedBiome = -1;
    this.biomeOrder = new Uint8Array([0, 1, 2, 3, 4, 5]);
    for (let i = this.biomeOrder.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = this.biomeOrder[i];
      this.biomeOrder[i] = this.biomeOrder[j];
      this.biomeOrder[j] = tmp;
    }
    this.biomeFrom = this.biomeOrder[0];
    this.biomeTo = this.biomeOrder[1];
    this.biomeBlend = 0.0;
    this.spatialBiomeTmp = new Float32Array(3); // [fromIdx, toIdx, blend]
    this.activeGroundNear = new Float32Array(3);
    this.activeGroundFar = new Float32Array(3);
    this.activeShoulder = new Float32Array(3);
    this.activeWater = new Float32Array(3);

    // Time-of-day state: start at 16.35h (warm afternoon / early Golden Hour)
    // 1:60 daytime sim rate; fast-night (20:00 -> 05:15) compresses to <1 min via driver vignettes
    this.clockHours = 16.35;
    this.solarClockHours = 16.35;
    this.nightFactor = 0.0;
    this.headlightStrength = 0.0;
    this.nightSegmentTimer = 2.0;
    this.nightJumpPending = 0; // 0=none, 1=right_window, 2=rear_mirror, 3=drowsy_blink
    this.nightJumpApplied = false;
    this.nightVignetteIndex = 0;
    this.nightVignetteElapsed = 0.0;
    this.blinkPhase = 0.0;
    this.blinkClosure = 0.0;

    // Weather state: 0=clear, 1=fog, 2=light_rain, 3=storm
    this.weatherFrom = 0;
    this.weatherTo = 0;
    this.weatherBlend = 1.0;
    this.weatherTimer = 150.0;
    this.cloudCover = 0.28;
    this.fogDensity = 0.0042;
    this.wetness = 0.0;
    this.rainAmount = 0.0;
    this.stormAmount = 0.0;
    this.lightningFlash = 0.0;
    this.lightningCooldown = 8.0;

    // Continuous Spline & Floating Origin
    this.time = 0.0;
    this.camS = 48.0;
    this.originS = 0.0;
    this.originSpineX = 0.0;
    this.chunkSlotsS = new Float64Array(N_CHUNKS);
    this.chunkSlotsS.fill(-99999);

    // Pre-allocated Roadside Prop Pool (struct-of-arrays, grouped by mesh ID at draw time)
    this.propActive = new Uint8Array(MAX_TOTAL_PROPS);
    this.propMesh = new Uint8Array(MAX_TOTAL_PROPS);
    this.propS = new Float64Array(MAX_TOTAL_PROPS);
    this.propU = new Float32Array(MAX_TOTAL_PROPS);
    this.propYOff = new Float32Array(MAX_TOTAL_PROPS);
    this.propScale = new Float32Array(MAX_TOTAL_PROPS);
    this.propScaleY = new Float32Array(MAX_TOTAL_PROPS);
    this.propYaw = new Float32Array(MAX_TOTAL_PROPS);
    this.propSeed = new Float32Array(MAX_TOTAL_PROPS);
    this.propTint = new Float32Array(MAX_TOTAL_PROPS * 3);
    // Bucket linked-list scratch for zero-GC instanced sorting by mesh ID
    this.meshBucketHead = new Int32Array(MESH.COUNT);
    this.propNextInBucket = new Int32Array(MAX_TOTAL_PROPS);

    // Pooled Traffic Vehicles (with C1 lane-redirect offsets & zipper-merge flags)
    this.vehActive = new Uint8Array(MAX_TRAFFIC);
    this.vehMesh = new Uint8Array(MAX_TRAFFIC);
    this.vehDir = new Int8Array(MAX_TRAFFIC); // +1 same direction, -1 oncoming
    this.vehLaneIdx = new Int8Array(MAX_TRAFFIC); // 0=outer, 1=mid/passing, 2=inner fast
    this.vehTargetLaneIdx = new Int8Array(MAX_TRAFFIC);
    this.vehLaneT = new Float32Array(MAX_TRAFFIC);
    this.vehLaneCooldown = new Float32Array(MAX_TRAFFIC);
    this.vehS = new Float64Array(MAX_TRAFFIC);
    this.vehLaneU = new Float32Array(MAX_TRAFFIC);
    this.vehRedirectOffset = new Float32Array(MAX_TRAFFIC);
    this.needsTaperYield = new Int8Array(MAX_TRAFFIC);
    this.vehSpeed = new Float32Array(MAX_TRAFFIC);
    this.vehDesiredSpeed = new Float32Array(MAX_TRAFFIC);
    this.vehExtra = new Float32Array(MAX_TRAFFIC); // 1.0 = police strobes
    this.vehTint = new Float32Array(MAX_TRAFFIC * 3);
    this.vehTwoLaneDecision = new Uint8Array(MAX_TRAFFIC); // 0=undecided, 1=follow_flow, 2=allow_yellow_pass
    this.passRngState = (((Math.random() * 0x7fffffff) | 0) ^ 0x5a17c9e3) | 1;

    // Autonomous Jeep Driver & Camera Rig State
    this.baseCruiseSpeed = 24.0; // m/s (~54 mph / ~86 km/h)
    this.currentSpeed = 24.0;
    this.displayedSpeed = 53.7;
    this.driverLaneIdx = 0;
    this.driverFromLaneIdx = 0;
    this.driverTargetLaneIdx = 0; // -1 = validated 2-lane oncoming pass, 0..2 = forward lane idx
    this.driverLaneU = 1.76;
    this.driverFromU = 1.76;
    this.driverTargetU = 1.76;
    this.laneRedirectOffset = 0.0;
    this.laneChangeT = 1.0;
    this.laneChangeDur = 2.4;
    this.passingState = 0; // 0=cruising, 1=signaling_check, 2=changing_out, 3=passing, 4=merging_back
    this.passingTimer = 0.0;
    this.preMergeSignalTimer = 0.0;
    this.maintainPassSpeedOnMerge = false;
    this.overtakeTargetIdx = -1;
    this.blinkerDir = 0; // -1 left, 0 off, +1 right
    this.blinkerPhase = 0.0;
    this.steerWheelAngle = 0.0;
    this.swerveOffset = 0.0;
    this.swerveTarget = 0.0;
    this.brakeFactor = 0.0;
    this.windBuffet = 0.0;
    this.suspPitch = 0.0;
    this.suspRoll = 0.0;
    this.suspHeave = 0.0;
    this.trafficSpawnTimer = 0.5;

    // Idle Look-Around State Machine (15-40s cooldown)
    this.lookCooldown = 16.0;
    this.lookState = 0; // 0=idle, 1=holding
    this.lookHoldTimer = 0.0;
    this.lookYaw = 0.0;
    this.lookPitch = 0.0;
    this.lookTargetYaw = 0.0;
    this.lookTargetPitch = 0.0;

    // Windshield Wipers & Pooled Splash Droplets
    this.wiperAngle = 0.06;
    this.wiperPhase = 0.0;
    this.wiperBonusSweeps = 0;
    this.splashActive = new Uint8Array(MAX_SPLASH);
    this.splashX = new Float32Array(MAX_SPLASH);
    this.splashY = new Float32Array(MAX_SPLASH);
    this.splashSize = new Float32Array(MAX_SPLASH);
    this.splashAlpha = new Float32Array(MAX_SPLASH);

    // Modular 3D Rain Box Seeds
    this.rainSeeds = new Float32Array(MAX_RAIN * 4);
    rseed(777);
    for (let i = 0; i < MAX_RAIN * 4; i++) this.rainSeeds[i] = rnd();

    // Road Hazards Pool (Potholes & Puddles)
    this.hazActive = new Uint8Array(MAX_HAZARDS);
    this.hazType = new Uint8Array(MAX_HAZARDS); // 1=pothole, 2=puddle
    this.hazTriggered = new Uint8Array(MAX_HAZARDS);
    this.hazS = new Float64Array(MAX_HAZARDS);
    this.hazU = new Float32Array(MAX_HAZARDS);
    this.hazRadius = new Float32Array(MAX_HAZARDS);
    this.puddleSpawnTimer = 6.0;

    // "Hero Script" Director State Machine (45-120s cooldown)
    this.heroCooldown = 48.0;
    // Police Chase -> Traffic Stop 2-part state
    this.policeStage = 0; // 0=none, 1=chase_overtake, 2=scheduled_stop, 3=parked_on_shoulder
    this.policeLaneDir = 1;
    this.policeLaneIdx = 1;
    this.policeS = 0.0;
    this.policeU = 0.0;
    this.policeSpeed = 0.0;
    this.policeStopCountdown = 0.0;
    this.pulledOverS = 0.0;
    this.pulledOverU = 0.0;
    this.policeRedGlow = 0.0;
    this.policeBlueGlow = 0.0;

    // Low-Flying Aircraft
    this.planeActive = 0;
    this.planeX = 0.0;
    this.planeY = 60.0;
    this.planeS = 0.0;
    this.planeVx = 0.0;
    this.planeVs = 0.0;
    this.planeYaw = 0.0;

    // Wildlife Crossing
    this.wildActive = 0;
    this.wildS = 0.0;
    this.wildU = 0.0;
    this.wildDir = 1.0;
    this.wildSpeed = 5.5;

    // Lighthouse tracking for rotating night beam
    this.lighthouseSlot = -1;

    // Build initial chunks & traffic so frame 0 is lush and populated in the random starting locale
    this.originSpineX = this._spineXAt(0.0);
    this._syncBiomeColorsAt(this.camS, true);
    const initLb = this._laneBlendAt(this.camS);
    const initCruiseIdx = this._openLaneCount(initLb, 1) >= 3 ? 1 : 0;
    this.driverLaneIdx = initCruiseIdx;
    this.driverFromLaneIdx = initCruiseIdx;
    this.driverTargetLaneIdx = initCruiseIdx;
    this.driverLaneU = this._evalLaneCenterU(initLb, 1, initCruiseIdx);
    this.driverFromU = this.driverLaneU;
    this.driverTargetU = this.driverLaneU;
    this._rebuildAllChunks();
    this._seedInitialTraffic();
  }

  /* ----------------------- Road Spine & Biome Geometry -------------------- */

  _evalBiomeAtS(s, out) {
    if (this.pinnedBiome >= 0) {
      out[0] = this.pinnedBiome;
      out[1] = this.pinnedBiome;
      out[2] = 0.0;
      return;
    }
    // ~5200m per biome (~3.6 min at 24 m/s) with a smooth 640m (~27s) cross-fade across shuffled locales
    const span = 5200.0;
    const fade = 640.0;
    const n = this.biomeOrder.length;
    const seg = floor(s / span);
    const rem = s - seg * span;
    const i0 = ((seg % n) + n) % n;
    const i1 = (i0 + 1) % n;
    out[0] = this.biomeOrder[i0];
    out[1] = this.biomeOrder[i1];
    out[2] = sstep(span - fade, span, rem);
  }

  _getCurveAmpAt(s) {
    this._evalBiomeAtS(s, this.spatialBiomeTmp);
    const a = BIOME_DEFS[this.spatialBiomeTmp[0] | 0].curveAmp;
    const b = BIOME_DEFS[this.spatialBiomeTmp[1] | 0].curveAmp;
    return mix(a, b, this.spatialBiomeTmp[2]);
  }

  _getHillAmpAt(s) {
    this._evalBiomeAtS(s, this.spatialBiomeTmp);
    const a = BIOME_DEFS[this.spatialBiomeTmp[0] | 0].hillAmp;
    const b = BIOME_DEFS[this.spatialBiomeTmp[1] | 0].hillAmp;
    return mix(a, b, this.spatialBiomeTmp[2]);
  }

  _getCurveAmp() {
    return this._getCurveAmpAt(this.camS);
  }

  _getHillAmp() {
    return this._getHillAmpAt(this.camS);
  }

  _rawSpineX(s) {
    return (
      42.0 * sin(s * 0.0034) +
      22.0 * sin(s * 0.0081 + 1.3) +
      9.5 * cos(s * 0.0165 - 0.6)
    );
  }

  _spineXAt(s) {
    return this._rawSpineX(s) * this._getCurveAmpAt(s);
  }

  _spineDXAt(s) {
    return (this._spineXAt(s + 0.5) - this._spineXAt(s - 0.5));
  }

  _bridgeFactor(s) {
    // Periodic bridge crossing every 960m spanning ~144m (12 chunks) with smooth ramps
    const m = ((s % 960.0) + 960.0) % 960.0;
    return sstep(560.0, 596.0, m) * (1.0 - sstep(716.0, 752.0, m));
  }

  _laneBlendAt(s) {
    this._evalBiomeAtS(s, this.spatialBiomeTmp);
    const pref = mix(
      BIOME_DEFS[this.spatialBiomeTmp[0] | 0].lanePref,
      BIOME_DEFS[this.spatialBiomeTmp[1] | 0].lanePref,
      this.spatialBiomeTmp[2]
    );
    // Modulate with C1-smooth highway wave so rural roads periodically open 3-lane passing stretches
    const wave = sin(s * 0.0031 + 0.8) * 0.55 + 0.35;
    const waveScale = mix(0.65, 0.2, sstep(1.25, 1.75, pref));
    const raw = clamp(pref + wave * waveScale, 0.0, 2.0);
    // Smooth continuous C1 quantization toward 0 (2-lane), 1 (3-lane), or 2 (6-lane)
    if (raw < 0.65) return sstep(0.34, 0.62, raw);
    return 1.0 + sstep(1.26, 1.66, raw);
  }

  _minOpenLanesInWindow(sStart, dir, dist) {
    let m = this._openLaneCount(this._laneBlendAt(sStart), dir);
    for (let step = 1; step <= 4; step++) {
      const lb = this._laneBlendAt(sStart + dir * (dist * (step / 4)));
      m = min(m, this._openLaneCount(lb, dir));
    }
    return m;
  }

  _roadHalfWidthFromBlend(lb) {
    if (lb <= 1.0) return mix(3.8, 5.65, lb);
    return mix(5.65, 11.8, lb - 1.0);
  }

  _evalSpineRebased(s, out) {
    const hAmp = this._getHillAmpAt(s);
    const br = this._bridgeFactor(s);
    const sx = this._spineXAt(s) - this.originSpineX;
    const dx = this._spineDXAt(s);
    const rawY = (5.4 * sin(s * 0.0052 + 0.4) + 2.4 * cos(s * 0.0121 - 0.9)) * hAmp;
    const bridgeY = 3.8 + 1.4 * sin(((s % 960.0) - 560.0) * 0.016);
    const sy = mix(rawY, bridgeY, br);
    const sz = -(s - this.originS);

    const tl = hypot(dx, 1.0) || 1.0;
    const tx = dx / tl;
    const tz = -1.0 / tl;
    const lb = this._laneBlendAt(s);
    out[0] = sx;
    out[1] = sy;
    out[2] = sz;
    out[3] = tx;
    out[4] = tz;
    out[5] = this._roadHalfWidthFromBlend(lb);
    return lb;
  }

  _worldPointAt(s, u, yOff, outPos) {
    this._evalSpineRebased(s, this.spineTmp);
    const rx = -this.spineTmp[4];
    const rz = this.spineTmp[3];
    outPos[0] = this.spineTmp[0] + rx * u;
    outPos[1] = this.spineTmp[1] + yOff;
    outPos[2] = this.spineTmp[2] + rz * u;
    return atan2(-this.spineTmp[3], -this.spineTmp[4]);
  }

  _syncBiomeColorsAt(s, updateCameraBiome = false) {
    this._evalBiomeAtS(s, this.spatialBiomeTmp);
    const b0 = this.spatialBiomeTmp[0] | 0;
    const b1 = this.spatialBiomeTmp[1] | 0;
    const t = this.spatialBiomeTmp[2];
    if (updateCameraBiome) {
      this.biomeFrom = b0;
      this.biomeTo = b1;
      this.biomeBlend = t;
    }
    const A = BIOME_DEFS[b0];
    const B = BIOME_DEFS[b1];
    for (let i = 0; i < 3; i++) {
      this.activeGroundNear[i] = mix(A.groundNear[i], B.groundNear[i], t);
      this.activeGroundFar[i] = mix(A.groundFar[i], B.groundFar[i], t);
      this.activeShoulder[i] = mix(A.shoulder[i], B.shoulder[i], t);
      this.activeWater[i] = mix(A.water[i], B.water[i], t);
    }
  }

  _syncBiomeColors() {
    this._syncBiomeColorsAt(this.camS, true);
  }

  _coastWeightAt(s) {
    this._evalBiomeAtS(s, this.spatialBiomeTmp);
    const b0 = this.spatialBiomeTmp[0] | 0;
    const b1 = this.spatialBiomeTmp[1] | 0;
    const t = this.spatialBiomeTmp[2];
    return (b0 === 3 ? 1 - t : 0) + (b1 === 3 ? t : 0);
  }

  _isCoastActive() {
    return this._coastWeightAt(this.camS);
  }

  _buildChunkAtSlot(slotIdx, chunkStartS, detailScale) {
    const gl = this.gl;
    const vBuf = this.roadVertScratch;
    let ptr = 0;

    for (let r = 0; r <= CHUNK_SEGS; r++) {
      const s = chunkStartS + (r / CHUNK_SEGS) * CHUNK_LEN;
      this._syncBiomeColorsAt(s, false);
      const coastW = this._coastWeightAt(s);
      const hAmp = this._getHillAmpAt(s);
      const lb = this._evalSpineRebased(s, this.spineTmp);
      const cx = this.spineTmp[0];
      const cy = this.spineTmp[1];
      const cz = this.spineTmp[2];
      const rx = -this.spineTmp[4];
      const rz = this.spineTmp[3];
      const hw = this.spineTmp[5];
      const shW = hw + 1.55;
      const vergeW = hw + 5.2;
      const midW = hw + 28.0;
      const farW = 148.0;
      const br = this._bridgeFactor(s);
      const wrappedS = ((s % 900.0) + 900.0) % 900.0;

      // 11 lateral columns: [-far, -mid, -verge, -sh, -hw, 0, +hw, +sh, +verge, +mid, +far]
      for (let k = 0; k < ROAD_COLS; k++) {
        let u = 0;
        let dy = 0;
        let code = 0.0;
        let cr = this.activeGroundNear[0];
        let cg = this.activeGroundNear[1];
        let cb = this.activeGroundNear[2];
        let nx = 0, ny = 1, nz = 0;

        const hillL = (fbm2(s * 0.018 + 3.1, 1.7, 2) - 0.32) * 18.0 * hAmp;
        const hillR = (fbm2(s * 0.018 + 19.4, 8.3, 2) - 0.32) * 18.0 * hAmp;

        if (k === 0) {
          u = -farW;
          dy = mix(hillL * 1.45 + coastW * 22.0, -9.8, br);
          cr = this.activeGroundFar[0];
          cg = this.activeGroundFar[1];
          cb = this.activeGroundFar[2];
        } else if (k === 1) {
          u = -midW;
          dy = mix(hillL * 0.55 + coastW * 11.5, -10.2, br);
          if (br > 0.35) {
            code = -1.0;
            cr = this.activeWater[0];
            cg = this.activeWater[1];
            cb = this.activeWater[2];
          } else {
            cr = mix(this.activeGroundNear[0], this.activeGroundFar[0], 0.5);
            cg = mix(this.activeGroundNear[1], this.activeGroundFar[1], 0.5);
            cb = mix(this.activeGroundNear[2], this.activeGroundFar[2], 0.5);
          }
          nx = coastW > 0.3 && br < 0.3 ? 0.45 : 0.0;
        } else if (k === 2) {
          u = -vergeW;
          dy = mix(-0.38, -10.2, br);
          if (br > 0.35) {
            code = -1.0;
            cr = this.activeWater[0];
            cg = this.activeWater[1];
            cb = this.activeWater[2];
          }
        } else if (k === 3) {
          u = -shW;
          dy = -0.06;
          code = 1.0;
          cr = this.activeShoulder[0];
          cg = this.activeShoulder[1];
          cb = this.activeShoulder[2];
        } else if (k === 4) {
          u = -hw;
          dy = 0.02;
          code = 2.0 + lb;
          cr = 0.17;
          cg = 0.18;
          cb = 0.20;
        } else if (k === 5) {
          u = 0.0;
          dy = 0.075; // Subtle asphalt drainage crown
          code = 2.0 + lb;
          cr = 0.18;
          cg = 0.19;
          cb = 0.21;
        } else if (k === 6) {
          u = hw;
          dy = 0.02;
          code = 2.0 + lb;
          cr = 0.17;
          cg = 0.18;
          cb = 0.20;
        } else if (k === 7) {
          u = shW;
          dy = -0.06;
          code = 1.0;
          cr = this.activeShoulder[0];
          cg = this.activeShoulder[1];
          cb = this.activeShoulder[2];
        } else if (k === 8) {
          u = vergeW;
          if (br > 0.35 || coastW > 0.45) {
            dy = br > 0.35 ? -10.2 : -3.4;
            code = -1.0;
            cr = this.activeWater[0];
            cg = this.activeWater[1];
            cb = this.activeWater[2];
          } else {
            dy = -0.38;
          }
        } else if (k === 9) {
          u = midW;
          if (br > 0.35 || coastW > 0.35) {
            dy = br > 0.35 ? -10.2 : -3.4;
            code = -1.0;
            cr = this.activeWater[0];
            cg = this.activeWater[1];
            cb = this.activeWater[2];
          } else {
            dy = hillR * 0.55;
            cr = mix(this.activeGroundNear[0], this.activeGroundFar[0], 0.5);
            cg = mix(this.activeGroundNear[1], this.activeGroundFar[1], 0.5);
            cb = mix(this.activeGroundNear[2], this.activeGroundFar[2], 0.5);
          }
        } else {
          u = farW;
          if (coastW > 0.35) {
            dy = -3.4;
            code = -1.0;
            cr = this.activeWater[0] * 0.85;
            cg = this.activeWater[1] * 0.9;
            cb = this.activeWater[2];
          } else {
            dy = mix(hillR * 1.45, -9.8, br);
            cr = this.activeGroundFar[0];
            cg = this.activeGroundFar[1];
            cb = this.activeGroundFar[2];
          }
        }

        const nl = hypot(nx, ny, nz) || 1;
        vBuf[ptr++] = cx + rx * u;
        vBuf[ptr++] = cy + dy;
        vBuf[ptr++] = cz + rz * u;
        vBuf[ptr++] = nx / nl;
        vBuf[ptr++] = ny / nl;
        vBuf[ptr++] = nz / nl;
        vBuf[ptr++] = cr;
        vBuf[ptr++] = cg;
        vBuf[ptr++] = cb;
        vBuf[ptr++] = u;
        vBuf[ptr++] = wrappedS;
        vBuf[ptr++] = code;
      }
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, this.roadVbo);
    gl.bufferSubData(
      gl.ARRAY_BUFFER,
      slotIdx * VERTS_PER_CHUNK * 12 * 4,
      vBuf
    );

    const savedSeed = _seed;
    this._populateChunkProps(slotIdx, chunkStartS, detailScale);
    _seed = savedSeed;
  }

  _setProp(idx, mesh, s, u, yOff, sc, scY, yaw, seed, r = 1, g = 1, b = 1) {
    this.propActive[idx] = 1;
    this.propMesh[idx] = mesh;
    this.propS[idx] = s;
    this.propU[idx] = u;
    this.propYOff[idx] = yOff;
    this.propScale[idx] = sc;
    this.propScaleY[idx] = scY;
    this.propYaw[idx] = yaw;
    this.propSeed[idx] = seed;
    this.propTint[idx * 3] = r;
    this.propTint[idx * 3 + 1] = g;
    this.propTint[idx * 3 + 2] = b;
  }

  _populateChunkProps(slotIdx, chunkStartS, detailScale) {
    const base = slotIdx * MAX_PROPS_PER_CHUNK;
    for (let i = 0; i < MAX_PROPS_PER_CHUNK; i++) {
      this.propActive[base + i] = 0;
    }

    const chunkIdx = Math.round(chunkStartS / CHUNK_LEN);
    rseed(chunkIdx * 131 + 17);
    let count = 0;
    const add = (mesh, s, u, yOff, sc, scY, yaw, r = 1, g = 1, b = 1) => {
      if (count >= MAX_PROPS_PER_CHUNK) return -1;
      const slot = base + count++;
      this._setProp(slot, mesh, s, u, yOff, sc, scY, yaw, rnd(), r, g, b);
      return slot;
    };

    const sMid = chunkStartS + CHUNK_LEN * 0.5;
    const lb = this._evalSpineRebased(sMid, this.spineTmp);
    const hw = this.spineTmp[5];
    const roadYaw = atan2(-this.spineTmp[3], -this.spineTmp[4]);
    const br = this._bridgeFactor(sMid);

    // 1. Bridge crossings: steel truss railings + piers + bridge lamps!
    if (br > 0.35) {
      const tint = (chunkIdx / 12 | 0) % 2 === 0 ? [0.68, 0.28, 0.22] : [0.46, 0.52, 0.58];
      add(MESH.BRIDGE_TRUSS, sMid, -(hw + 0.95), 0.0, 1.0, 1.0, roadYaw, tint[0], tint[1], tint[2]);
      add(MESH.BRIDGE_TRUSS, sMid, hw + 0.95, 0.0, 1.0, 1.0, roadYaw, tint[0], tint[1], tint[2]);
      if (lb > 1.55) {
        add(MESH.JERSEY_BARRIER, sMid, 0.0, 0.02, 1.0, 1.0, roadYaw);
      }
      if (chunkIdx % 3 === 0 && rnd() < 0.55) {
        add(MESH.SAILBOAT, sMid + rr(-4, 4), (rnd() < 0.5 ? -1 : 1) * rr(28, 65), -10.2, rr(0.9, 1.35), 1.0, rr(0, TAU));
      }
      return;
    }

    // 2. Divided 6-lane interstate infrastructure (center Jersey barrier + highway sign gantries)
    if (lb > 1.55) {
      add(MESH.JERSEY_BARRIER, sMid, 0.0, 0.02, 1.0, 1.0, roadYaw);
      if (chunkIdx % 9 === 0) {
        add(MESH.HIGHWAY_GANTRY, sMid, 0.0, -0.1, 1.0, 1.0, roadYaw);
      }
    }

    // Choose biome spatially at chunk sMid across transition cross-fades
    this._evalBiomeAtS(sMid, this.spatialBiomeTmp);
    const chunkB0 = this.spatialBiomeTmp[0] | 0;
    const chunkB1 = this.spatialBiomeTmp[1] | 0;
    const chunkBBlend = this.spatialBiomeTmp[2];
    const chunkHillAmp = this._getHillAmpAt(sMid);
    const pickBiome = () => (rnd() < chunkBBlend ? chunkB1 : chunkB0);
    const propBudget = Math.max(4, Math.floor(16 * detailScale));

    // Shoulder linear infrastructure per biome
    const bMain = pickBiome();
    if (bMain === 0 || bMain === 3) {
      // Guardrails on coastal edge or winding forest curves
      if (bMain === 3) {
        add(MESH.GUARDRAIL, chunkStartS + 3.0, hw + 1.15, 0.0, 1.0, 1.0, roadYaw);
        add(MESH.GUARDRAIL, chunkStartS + 9.0, hw + 1.15, 0.0, 1.0, 1.0, roadYaw);
      } else if (chunkIdx % 2 === 0) {
        const side = chunkIdx % 4 === 0 ? -1 : 1;
        add(MESH.GUARDRAIL, chunkStartS + 3.0, side * (hw + 1.15), 0.0, 1.0, 1.0, roadYaw + (side < 0 ? PI : 0));
      }
    } else if (bMain === 1) {
      // Country wooden split-rail fences along shoulders
      for (const side of [-1, 1]) {
        add(MESH.FENCE_SEG, chunkStartS + 2.0, side * (hw + 3.4), -0.25, 1.0, 1.0, roadYaw);
        add(MESH.FENCE_SEG, chunkStartS + 6.0, side * (hw + 3.4), -0.25, 1.0, 1.0, roadYaw);
        add(MESH.FENCE_SEG, chunkStartS + 10.0, side * (hw + 3.4), -0.25, 1.0, 1.0, roadYaw);
      }
    } else if (bMain === 4 || bMain === 5) {
      // Streetlights & utility poles in Urban / Big City
      if (chunkIdx % 2 === 0) {
        add(MESH.STREETLIGHT, sMid, hw + 1.65, -0.1, 1.0, 1.0, roadYaw);
        add(MESH.STREETLIGHT, sMid, -(hw + 1.65), -0.1, 1.0, 1.0, roadYaw + PI);
      } else if (bMain === 4) {
        add(MESH.UTILITY_POLE, sMid, hw + 3.2, -0.2, 1.0, 1.0, roadYaw);
      }
    }

    // Biome-specific roadside scenery scatter
    for (let i = 0; i < propBudget && count < MAX_PROPS_PER_CHUNK; i++) {
      const bm = pickBiome();
      const s = chunkStartS + rnd() * CHUNK_LEN;
      const side = rnd() < 0.5 ? -1 : 1;

      if (bm === 0) {
        // Forest: dense pines, oaks, ferns, mossy boulders
        const u = side * (hw + 4.8 + pow(rnd(), 1.35) * 58.0);
        const hillLift = max(0, (abs(u) - (hw + 5.2)) * 0.14 * chunkHillAmp);
        const roll = rnd();
        if (roll < 0.56) {
          const g = rr(0.82, 1.18);
          add(MESH.PINE_TREE, s, u, hillLift - 0.35, rr(0.85, 1.65), rr(0.9, 1.25), rr(0, TAU), g * 0.9, g, g * 0.92);
        } else if (roll < 0.78) {
          const g = rr(0.85, 1.2);
          add(MESH.OAK_TREE, s, u, hillLift - 0.35, rr(0.8, 1.45), rr(0.9, 1.15), rr(0, TAU), g, g * 1.05, g * 0.85);
        } else if (roll < 0.90) {
          add(MESH.FERN_BUSH, s, side * (hw + rr(3.5, 14.0)), -0.3, rr(0.8, 1.4), 1.0, rr(0, TAU));
        } else {
          add(MESH.BOULDER, s, side * (hw + rr(4.2, 22.0)), -0.25, rr(0.7, 1.8), rr(0.7, 1.2), rr(0, TAU), 0.78, 0.88, 0.76);
        }
      } else if (bm === 1) {
        // Country / Farmland: red barns, grain silos, animated wind turbines, scattered oaks
        if (i === 0 && chunkIdx % 6 === 0) {
          const bSide = chunkIdx % 12 === 0 ? 1 : -1;
          const bu = bSide * (hw + rr(18.0, 32.0));
          add(MESH.RED_BARN, s, bu, 0.2, rr(0.95, 1.15), 1.0, roadYaw + (bSide > 0 ? -0.4 : 0.4));
          add(MESH.GRAIN_SILO, s + 6.5, bu + bSide * 6.2, 0.2, 1.0, rr(0.95, 1.2), 0);
        } else if (i === 1 && chunkIdx % 4 === 0) {
          const tu = side * (hw + rr(36.0, 78.0));
          const ty = 2.2 * chunkHillAmp;
          add(MESH.TURBINE_TOWER, s, tu, ty, 1.1, 1.0, roadYaw + 0.3);
          add(MESH.TURBINE_ROTOR, s, tu, ty, 1.1, 1.0, roadYaw + 0.3);
        } else if (rnd() < 0.25) {
          const u = side * (hw + rr(9.0, 56.0));
          add(MESH.OAK_TREE, s, u, 0.0, rr(0.85, 1.35), 1.0, rr(0, TAU), 1.08, 1.02, 0.82);
        }
      } else if (bm === 2) {
        // Tropics: curved coconut palms, lush ferns, volcanic boulders
        const u = side * (hw + 4.4 + pow(rnd(), 1.3) * 52.0);
        const r = rnd();
        if (r < 0.52) {
          add(MESH.PALM_TREE, s, u, -0.3, rr(0.85, 1.45), rr(0.9, 1.2), rr(0, TAU));
        } else if (r < 0.86) {
          add(MESH.FERN_BUSH, s, side * (hw + rr(3.2, 18.0)), -0.3, rr(1.0, 1.85), 1.0, rr(0, TAU));
        } else {
          add(MESH.BOULDER, s, u, -0.2, rr(1.1, 2.6), rr(1.0, 1.8), rr(0, TAU), 0.52, 0.56, 0.50);
        }
      } else if (bm === 3) {
        // Coast: towering layered cliffs on Left (-u), open ocean with sailboats & lighthouses on Right (+u)
        if (i < 2) {
          add(MESH.CLIFF_WALL, chunkStartS + i * 6.0 + 3.0, -(hw + rr(9.5, 13.5)), -0.4, rr(1.0, 1.35), rr(0.95, 1.4), roadYaw + rr(-0.15, 0.15));
        } else if (i === 2 && chunkIdx % 14 === 0) {
          const lhU = hw + rr(28.0, 46.0);
          add(MESH.BOULDER, sMid, lhU, -3.6, 5.8, 2.4, rr(0, TAU), 0.55, 0.53, 0.50);
          const lhSlot = add(MESH.LIGHTHOUSE, sMid, lhU, -1.8, 1.1, 1.1, roadYaw);
          if (lhSlot >= 0) this.lighthouseSlot = lhSlot;
        } else if (i === 3 && chunkIdx % 4 === 0) {
          add(MESH.SAILBOAT, s, hw + rr(32.0, 92.0), -3.45, rr(1.0, 1.6), 1.0, rr(0, TAU));
        } else if (rnd() < 0.35) {
          add(MESH.BOULDER, s, -(hw + rr(3.6, 7.5)), -0.25, rr(0.7, 1.6), 1.0, rr(0, TAU));
        }
      } else if (bm === 4) {
        // Urban / Suburbs: low-rise shops, billboards, sidewalk trees
        if (i < 2) {
          const sSide = i === 0 ? -1 : 1;
          const paint = SHOP_PAINTS[(chunkIdx + i * 3) % SHOP_PAINTS.length];
          add(
            MESH.URBAN_SHOP,
            sMid + rr(-1.5, 1.5),
            sSide * (hw + rr(10.5, 14.5)),
            -0.25,
            rr(0.9, 1.18),
            rr(0.85, 1.35),
            roadYaw + (sSide > 0 ? -PI * 0.5 : PI * 0.5),
            paint[0], paint[1], paint[2]
          );
        } else if (i === 2 && chunkIdx % 5 === 0) {
          add(MESH.BILLBOARD, s, side * (hw + 8.5), -0.25, 1.0, 1.0, roadYaw + rr(-0.25, 0.25));
        } else if (rnd() < 0.35) {
          add(MESH.OAK_TREE, s, side * (hw + rr(4.8, 8.2)), -0.25, rr(0.65, 0.95), 1.0, rr(0, TAU));
        }
      } else {
        // Big City: towering skyscrapers with procedural night window grids & neon bands!
        if (i < 4) {
          const cSide = i % 2 === 0 ? -1 : 1;
          const row = i < 2 ? 0 : 1;
          const bu = cSide * (hw + 12.5 + row * 16.5 + rr(-1.5, 2.5));
          const hScale = rr(0.65, 1.65);
          const tint = 0.78 + 0.28 * rnd();
          add(
            MESH.SKYSCRAPER,
            chunkStartS + (i % 2) * 5.5 + 3.0,
            bu,
            -0.35,
            rr(0.88, 1.18),
            hScale,
            roadYaw,
            tint * 0.92, tint * 0.96, tint * 1.06
          );
        } else if (i === 4 && chunkIdx % 6 === 0) {
          add(MESH.BILLBOARD, s, side * (hw + 7.2), -0.25, 1.1, 1.1, roadYaw);
        }
      }
    }
  }

  _rebuildAllChunks(detailScale = 1.0) {
    const firstChunkIdx = floor(this.camS / CHUNK_LEN) - 3;
    for (let i = 0; i < N_CHUNKS; i++) {
      const idx = firstChunkIdx + i;
      const slot = ((idx % N_CHUNKS) + N_CHUNKS) % N_CHUNKS;
      const cs = idx * CHUNK_LEN;
      this.chunkSlotsS[slot] = cs;
      this._buildChunkAtSlot(slot, cs, detailScale);
    }
  }

  _rebaseOriginIfNeeded(detailScale) {
    if (this.camS - this.originS < 768.0) return;
    this.originS += 768.0;
    this.originSpineX = this._spineXAt(this.originS);
    this._rebuildAllChunks(detailScale);
  }

  /* ----------------------- Traffic, Driver & Hero AI ---------------------- */

  _vehHalfLen(mesh) {
    if (mesh === MESH.SEMI_TRUCK) return 7.15;
    if (mesh === MESH.PICKUP) return 2.75;
    if (mesh === MESH.SUV) return 2.50;
    if (mesh === MESH.POLICE_CRUISER) return 2.45;
    if (mesh === MESH.HATCHBACK) return 2.05;
    return 2.35; // SEDAN
  }

  _vehHalfWidth(mesh) {
    if (mesh === MESH.SEMI_TRUCK) return 1.28;
    if (mesh === MESH.PICKUP || mesh === MESH.SUV) return 1.04;
    return 0.98;
  }

  _openLaneCount(lb, dir) {
    // Only open extra lanes once asphalt has fully widened so vehicles never clip shoulders or barriers
    if (dir > 0) {
      if (lb >= 1.92) return 3;
      if (lb >= 0.92) return 2;
      return 1;
    }
    return lb >= 1.92 ? 3 : 1;
  }

  _evalLaneCenterU(lb, dir, laneIdx) {
    // Continuous lane-center tracking aligned with ROAD_FS painted lines across 2 <-> 3 <-> 6 lanes:
    // lb=0 (2-lane, hw=3.80): oncoming=[-1.76], forward=[+1.76]
    // lb=1 (3-lane, hw=5.65): oncoming=[-3.60], forward=[+3.55 (0), -0.05 (1)]
    // lb=2 (6-lane, hw=11.80): oncoming=[-9.68 (0), -6.16 (1), -2.64 (2)], forward=[+9.68 (0), +6.16 (1), +2.64 (2)]
    if (dir < 0 || laneIdx < 0) {
      const idx = dir < 0 ? clamp(laneIdx, 0, 2) : 0;
      if (lb <= 1.0) return mix(-1.76, -3.60, lb);
      const t = lb - 1.0;
      if (idx === 0) return mix(-3.60, -9.68, t);
      if (idx === 1) return mix(-3.60, -6.16, t);
      return mix(-3.60, -2.64, t);
    }

    const idx = clamp(laneIdx, 0, 2);
    if (lb <= 1.0) {
      if (idx === 0) return mix(1.76, 3.55, lb);
      return mix(1.76, -0.05, lb);
    }
    const t = lb - 1.0;
    if (idx === 0) return mix(3.55, 9.68, t);
    if (idx === 1) return mix(-0.05, 6.16, t);
    return mix(-0.05, 2.64, t);
  }

  _realignTrafficToOpenLanes() {
    for (let i = 0; i < MAX_TRAFFIC; i++) {
      if (!this.vehActive[i]) continue;
      const lb = this._laneBlendAt(this.vehS[i]);
      const maxLane = this._openLaneCount(lb, this.vehDir[i]) - 1;
      const clamped = min(this.vehLaneIdx[i], maxLane);
      this.vehLaneIdx[i] = clamped;
      this.vehTargetLaneIdx[i] = clamped;
      this.vehLaneT[i] = 1.0;
      this.vehRedirectOffset[i] = 0.0;
      this.vehLaneU[i] = this._evalLaneCenterU(lb, this.vehDir[i], clamped);
    }
    const lbCam = this._laneBlendAt(this.camS);
    const maxFwd = this._openLaneCount(lbCam, 1) - 1;
    const defIdx = maxFwd >= 2 ? 1 : 0;
    this.passingState = 0;
    this.maintainPassSpeedOnMerge = false;
    this.preMergeSignalTimer = 0.0;
    this.blinkerDir = 0;
    this.laneRedirectOffset = 0.0;
    this.driverLaneIdx = defIdx;
    this.driverFromLaneIdx = defIdx;
    this.driverTargetLaneIdx = defIdx;
    this.driverLaneU = this._evalLaneCenterU(lbCam, 1, defIdx);
    this.driverFromU = this.driverLaneU;
    this.driverTargetU = this.driverLaneU;

    // Cull any vehicles that were side-by-side in 6 lanes and now share a narrower lane
    for (let i = 0; i < MAX_TRAFFIC; i++) {
      if (!this.vehActive[i]) continue;
      const hlI = this._vehHalfLen(this.vehMesh[i]);
      const hwI = this._vehHalfWidth(this.vehMesh[i]);
      if (
        abs(this.vehLaneU[i] - this.driverLaneU) < hwI + 1.5 &&
        abs(this.vehS[i] - this.camS) < hlI + 14.0
      ) {
        this.vehActive[i] = 0;
        continue;
      }
      for (let j = 0; j < i; j++) {
        if (!this.vehActive[j]) continue;
        const hlJ = this._vehHalfLen(this.vehMesh[j]);
        const hwJ = this._vehHalfWidth(this.vehMesh[j]);
        if (
          abs(this.vehLaneU[i] - this.vehLaneU[j]) < hwI + hwJ + 0.5 &&
          abs(this.vehS[i] - this.vehS[j]) < hlI + hlJ + 9.0
        ) {
          this.vehActive[i] = 0;
          break;
        }
      }
    }
  }

  _spawnVehicleAt(i, s, dir, lb) {
    const nLanes = this._minOpenLanesInWindow(s, dir, 180.0);
    const laneIdx = (rnd() * nLanes) | 0;

    const r = rnd();
    let mesh = MESH.SEDAN;
    let speedMul = rr(0.78, 0.93);
    if (r < 0.28) mesh = MESH.SEDAN;
    else if (r < 0.50) mesh = MESH.HATCHBACK;
    else if (r < 0.72) mesh = MESH.SUV;
    else if (r < 0.87) mesh = MESH.PICKUP;
    else {
      mesh = MESH.SEMI_TRUCK;
      speedMul = rr(0.70, 0.80);
    }
    // Keep slower semis preferentially in outer right lane (lane 0) on multi-lane roads
    const finalLaneIdx = mesh === MESH.SEMI_TRUCK && nLanes >= 2 ? 0 : laneIdx;
    const finalU = this._evalLaneCenterU(lb, dir, finalLaneIdx);
    const halfLen = this._vehHalfLen(mesh);
    const halfW = this._vehHalfWidth(mesh);

    // Verify zero bumper-to-bumper overlap + generous headway against all active vehicles & POV Jeep
    if (
      abs(s - this.camS) < halfLen + 40.0 &&
      (abs(finalU - this.driverLaneU) < halfW + 1.9 || abs(finalU - this.driverTargetU) < halfW + 1.9)
    ) {
      return false;
    }
    for (let j = 0; j < MAX_TRAFFIC; j++) {
      if (!this.vehActive[j]) continue;
      const lbJ = this._laneBlendAt(this.vehS[j]);
      const jTgtU = this._evalLaneCenterU(lbJ, this.vehDir[j], this.vehTargetLaneIdx[j]);
      const latClear = halfW + this._vehHalfWidth(this.vehMesh[j]) + 0.85;
      if (abs(this.vehLaneU[j] - finalU) < latClear || abs(jTgtU - finalU) < latClear) {
        const minClear = halfLen + this._vehHalfLen(this.vehMesh[j]) + 26.0;
        if (abs(this.vehS[j] - s) < minClear) return false;
      }
    }

    const desiredSpd = this.baseCruiseSpeed * (dir > 0 ? speedMul : rr(0.86, 1.08));
    const paint = VEHICLE_PAINTS[(rnd() * VEHICLE_PAINTS.length) | 0];
    this.vehActive[i] = 1;
    this.vehMesh[i] = mesh;
    this.vehDir[i] = dir;
    this.vehLaneIdx[i] = finalLaneIdx;
    this.vehTargetLaneIdx[i] = finalLaneIdx;
    this.vehLaneT[i] = 1.0;
    this.vehLaneCooldown[i] = rr(3.0, 9.0);
    this.vehS[i] = s;
    this.vehLaneU[i] = finalU;
    this.vehRedirectOffset[i] = 0.0;
    this.vehSpeed[i] = desiredSpd;
    this.vehDesiredSpeed[i] = desiredSpd;
    this.vehExtra[i] = 0.0;
    this.vehTwoLaneDecision[i] = 0;
    this.vehTint[i * 3] = paint[0];
    this.vehTint[i * 3 + 1] = paint[1];
    this.vehTint[i * 3 + 2] = paint[2];
    return true;
  }

  _nextPassRand() {
    this.passRngState = (this.passRngState + 0x6d2b79f5) | 0;
    let t = Math.imul(this.passRngState ^ (this.passRngState >>> 15), 1 | this.passRngState);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  _seedInitialTraffic() {
    rseed(909);
    for (let i = 0; i < 10; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const s = this.camS + (dir > 0 ? 40.0 + i * 28.0 : 58.0 + i * 30.0);
      this._spawnVehicleAt(i, s, dir, this._laneBlendAt(s));
    }
  }

  _triggerWindshieldSplash() {
    for (let i = 0; i < MAX_SPLASH; i++) {
      this.splashActive[i] = 1;
      this.splashX[i] = rr(-0.48, 0.86);
      this.splashY[i] = rr(-0.26, 0.28);
      this.splashSize[i] = rr(0.012, 0.036);
      this.splashAlpha[i] = rr(0.65, 0.98);
    }
    this.wiperBonusSweeps = Math.max(this.wiperBonusSweeps, 3);
  }

  _isClusterOffScreen() {
    // Transform all 4 corners of the binnacle bezel [-0.118..+0.118] x [-0.290..-0.222] at z=-0.703
    // into cockpit view space and verify the entire bounding box lies strictly outside [-1.04, +1.04] NDC.
    const m = this.matCockpitView;
    const tx = max(this.tanHalfFov[0], 0.25);
    const ty = max(this.tanHalfFov[1], 0.25);
    const pz = -0.703;
    let minX = 999.0, maxX = -999.0;
    let minY = 999.0, maxY = -999.0;
    for (let c = 0; c < 4; c++) {
      const px = c === 0 || c === 3 ? -0.118 : 0.118;
      const py = c < 2 ? -0.290 : -0.222;
      const vx = m[0] * px + m[4] * py + m[8] * pz + m[12];
      const vy = m[1] * px + m[5] * py + m[9] * pz + m[13];
      const vz = m[2] * px + m[6] * py + m[10] * pz + m[14];
      const invZ = 1.0 / max(-vz, 0.05);
      const nx = (vx * invZ) / tx;
      const ny = (vy * invZ) / ty;
      if (nx < minX) minX = nx;
      if (nx > maxX) maxX = nx;
      if (ny < minY) minY = ny;
      if (ny > maxY) maxY = ny;
    }
    return maxX < -1.04 || minX > 1.04 || maxY < -1.04 || minY > 1.04;
  }

  _updateTimeAndWeather(dt, config, hass) {
    // Advance drowsy nighttime eyelid blink if active (0.30s close -> 0.15s full shut -> 0.27s open)
    if (this.blinkPhase > 0.0) {
      this.blinkPhase += dt / 0.72;
      if (this.blinkPhase >= 1.0) {
        this.blinkPhase = 0.0;
        this.blinkClosure = 0.0;
      } else if (this.blinkPhase < 0.40) {
        this.blinkClosure = sstep(0.0, 0.40, this.blinkPhase);
      } else if (this.blinkPhase < 0.61) {
        this.blinkClosure = 1.0;
      } else {
        this.blinkClosure = 1.0 - sstep(0.61, 1.0, this.blinkPhase);
      }
    } else {
      this.blinkClosure = 0.0;
    }

    // 1. Time-of-Day: 1:60 base rate; fast night (<1m for 20:00 -> 05:15) via driver vignettes
    const tMode = config.time_mode || "cycle";
    const gentleOffset = (this.time / 60.0) % 0.45;
    if (tMode === "dawn") {
      this.solarClockHours = 6.15;
      this.clockHours = 6.05 + gentleOffset * 0.4;
      this.nightJumpPending = 0;
    } else if (tMode === "morning") {
      this.solarClockHours = 9.0;
      this.clockHours = 8.85 + gentleOffset;
      this.nightJumpPending = 0;
    } else if (tMode === "midday") {
      this.solarClockHours = 12.8;
      this.clockHours = 12.6 + gentleOffset;
      this.nightJumpPending = 0;
    } else if (tMode === "golden_hour") {
      this.solarClockHours = 18.45;
      this.clockHours = 18.35 + gentleOffset * 0.4;
      this.nightJumpPending = 0;
    } else if (tMode === "dusk") {
      this.solarClockHours = 19.15;
      this.clockHours = 19.05 + gentleOffset * 0.35;
      this.nightJumpPending = 0;
    } else if (tMode === "night") {
      this.solarClockHours = 23.0;
      this.clockHours = 22.75 + gentleOffset;
      this.nightJumpPending = 0;
    } else if (tMode === "ha_sun" && hass?.states?.["sun.sun"]) {
      this.nightJumpPending = 0;
      const sunState = hass.states["sun.sun"];
      const elev = Number(sunState.attributes?.elevation);
      const rising = Boolean(sunState.attributes?.rising);
      if (Number.isFinite(elev)) {
        const norm = clamp((elev + 12) / 72, 0, 1);
        this.clockHours = rising ? mix(5.5, 12.5, norm) : mix(19.6, 12.5, norm);
      } else {
        this.clockHours = (this.clockHours + dt / 60.0) % 24.0;
      }
      this.solarClockHours = this.clockHours;
    } else {
      // Autonomous cycle: 1:60 base rate, starting night-compression vignettes right around 20:00
      this.clockHours = (this.clockHours + dt / 60.0) % 24.0;
      const isDeepNight = this.clockHours >= 20.0 || this.clockHours < 5.58;

      if (isDeepNight) {
        const hoursToPreDawn =
          this.clockHours >= 20.0 ? (24.0 - this.clockHours) + 5.58 : 5.58 - this.clockHours;

        if (this.nightJumpPending === 0) {
          this.nightSegmentTimer -= dt;
          if (
            this.nightSegmentTimer <= 0 &&
            hoursToPreDawn > 0.38 &&
            this.policeStage !== 1 &&
            !this.wildActive
          ) {
            this.nightJumpApplied = false;
            this.nightVignetteElapsed = 0.0;
            // Use drowsy eye-blink for final pre-dawn jump, active pass, or when look-around is off
            if (config.enable_look_around === false || hoursToPreDawn <= 3.45 || this.passingState !== 0) {
              this.nightJumpPending = 3;
              this.blinkPhase = 0.001;
            } else {
              this.nightVignetteIndex = (this.nightVignetteIndex + 1) % 3;
              if (this.nightVignetteIndex === 1) {
                // Vignette 1: Turn head right out passenger window (rotates binnacle off left/bottom!)
                this.nightJumpPending = 1;
                this.lookState = 1;
                this.lookTargetYaw = -0.76;
                this.lookTargetPitch = 0.18;
                this.lookHoldTimer = 2.35;
              } else if (this.nightVignetteIndex === 2) {
                // Vignette 2: Glance up at rearview mirror (pushes binnacle below bottom edge!)
                this.nightJumpPending = 2;
                this.lookState = 1;
                this.lookTargetYaw = -0.16;
                this.lookTargetPitch = 0.34;
                this.lookHoldTimer = 2.15;
              } else {
                // Vignette 3: Slow drowsy highway eye-blink
                this.nightJumpPending = 3;
                this.blinkPhase = 0.001;
              }
            }
          }
        } else {
          this.nightVignetteElapsed += dt;
        }
      } else {
        this.nightJumpPending = 0;
        this.nightJumpApplied = false;
        this.nightSegmentTimer = 2.0;
      }

      // Smoothly slew solar/moon angle during deep-night gaze jumps so moon never teleports in sky
      let dSolar = ((this.clockHours - this.solarClockHours + 36.0) % 24.0) - 12.0;
      const slewRate = this.nightFactor > 0.96 ? 0.34 : 2.5;
      if (abs(dSolar) <= slewRate * dt) {
        this.solarClockHours = this.clockHours;
      } else {
        this.solarClockHours = (this.solarClockHours + clamp(dSolar, -slewRate * dt, slewRate * dt) + 24.0) % 24.0;
      }
    }

    // Summer-roadtrip solar elevation & azimuth (~05:45 sunrise, ~19:15 sunset, ~19:45 nightfall)
    const dayAngle = ((this.solarClockHours - 6.53) / 24.0) * TAU;
    const sunElev = sin(dayAngle) + 0.135; // >0 day, <0 night
    const sunAz = cos(dayAngle) * 0.65;
    const sy = clamp(sunElev, -0.35, 0.92);
    const sx = sunAz;
    const sz = -0.76;
    const sl = hypot(sx, sy, sz) || 1;
    this.sunDir[0] = sx / sl;
    this.sunDir[1] = max(sy / sl, 0.06); // Keep grazing rim light direction above horizon
    this.sunDir[2] = sz / sl;

    const dawnDusk = sstep(-0.14, 0.04, sunElev) * (1.0 - sstep(0.08, 0.42, sunElev));
    const dayF = sstep(-0.08, 0.32, sunElev);
    this.nightFactor = 1.0 - sstep(-0.18, 0.06, sunElev);

    // 2. Spatial Biome Sync (matches baked road/terrain geometry at camS with zero drift)
    const bMode = config.biome_mode || "auto";
    this.pinnedBiome = BIOME_KEYS.indexOf(bMode);
    this._syncBiomeColorsAt(this.camS, true);

    // 3. Weather State Machine (2-5 min biome-weighted transitions)
    const wMode = config.weather_mode || "auto";
    let targetW = -1;
    if (wMode === "clear") targetW = 0;
    else if (wMode === "fog") targetW = 1;
    else if (wMode === "light_rain") targetW = 2;
    else if (wMode === "storm") targetW = 3;
    else if (wMode === "ha_weather" && config.weather_entity && hass?.states?.[config.weather_entity]) {
      const cond = String(hass.states[config.weather_entity].state || "").toLowerCase();
      if (cond.includes("pour") || cond.includes("lightning") || cond.includes("hail")) targetW = 3;
      else if (cond.includes("rain") || cond.includes("drizzle")) targetW = 2;
      else if (cond.includes("fog") || cond.includes("cloudy") || cond.includes("mist")) targetW = 1;
      else targetW = 0;
    }

    if (targetW >= 0) {
      if (this.weatherTo !== targetW) {
        this.weatherFrom = this.weatherTo;
        this.weatherTo = targetW;
        this.weatherBlend = 0.0;
      }
      this.weatherBlend = min(1.0, this.weatherBlend + dt * 0.5);
    } else {
      if (this.weatherBlend < 1.0) {
        this.weatherBlend = min(1.0, this.weatherBlend + dt / 20.0);
      } else {
        this.weatherTimer -= dt;
        if (this.weatherTimer <= 0) {
          const weights = BIOME_DEFS[this.biomeFrom].weatherWeights;
          let pick = rnd();
          let nextW = 0;
          for (let w = 0; w < 4; w++) {
            pick -= weights[w];
            if (pick <= 0) {
              nextW = w;
              break;
            }
          }
          this.weatherFrom = this.weatherTo;
          this.weatherTo = nextW;
          this.weatherBlend = 0.0;
          this.weatherTimer = rr(120.0, 300.0);
        }
      }
    }

    // Weather target vectors: [cloud, fogDens, wetness, rain, storm]
    const W_TABLE = [
      [0.25, 0.0038, 0.0, 0.0, 0.0],  // Clear / Partly Cloudy
      [0.88, 0.0175, 0.18, 0.0, 0.0], // Overcast / Heavy Mist & Fog
      [0.78, 0.0085, 0.72, 0.55, 0.0], // Light Rain
      [0.96, 0.0135, 0.96, 1.0, 1.0], // Heavy Downpour / Passing Storm
    ];
    const wf = W_TABLE[this.weatherFrom];
    const wt = W_TABLE[this.weatherTo];
    const wb = this.weatherBlend;
    this.cloudCover = mix(wf[0], wt[0], wb);
    const biomeFogM = mix(BIOME_DEFS[this.biomeFrom].fogMult, BIOME_DEFS[this.biomeTo].fogMult, this.biomeBlend);
    this.fogDensity = mix(wf[1], wt[1], wb) * biomeFogM;
    const targetWet = mix(wf[2], wt[2], wb);
    this.wetness = targetWet > this.wetness
      ? mix(this.wetness, targetWet, min(1, dt * 0.4))
      : mix(this.wetness, targetWet, min(1, dt * 0.08)); // Road dries gradually after rain!
    this.rainAmount = mix(wf[3], wt[3], wb);
    this.stormAmount = mix(wf[4], wt[4], wb);

    // Distant sheet-lightning during storms
    if (this.stormAmount > 0.35) {
      this.lightningCooldown -= dt;
      if (this.lightningCooldown <= 0) {
        this.lightningFlash = 1.0;
        this.lightningCooldown = rr(5.5, 15.0);
      }
    }
    this.lightningFlash = max(0.0, this.lightningFlash - dt * 3.8);

    // Interpolate Sky, Sun, Ambient & Horizon Fog across Day / Golden Hour / Night / Weather
    const bA = BIOME_DEFS[this.biomeFrom];
    const bB = BIOME_DEFS[this.biomeTo];
    for (let i = 0; i < 3; i++) {
      let st = mix(bA.skyTop[i], bB.skyTop[i], this.biomeBlend);
      let sm = mix(bA.skyMid[i], bB.skyMid[i], this.biomeBlend);
      let fg = mix(bA.fog[i], bB.fog[i], this.biomeBlend);

      // Golden Hour / Dawn warm coral-amber shift
      const goldTop = [0.16, 0.24, 0.52][i];
      const goldMid = [0.88, 0.50, 0.30][i];
      const goldFog = [0.96, 0.62, 0.36][i];
      st = mix(st, goldTop, dawnDusk * 0.72);
      sm = mix(sm, goldMid, dawnDusk * 0.82);
      fg = mix(fg, goldFog, dawnDusk * 0.85);

      // Overcast / Storm desaturation & darkening
      const grey = (sm + fg) * 0.38;
      const overcast = sat((this.cloudCover - 0.35) * 1.35);
      st = mix(st, grey * 0.72, overcast * 0.75);
      sm = mix(sm, grey * 0.85, overcast * 0.78);
      fg = mix(fg, grey * 0.92, overcast * 0.75);

      // Night darkening
      const nightTop = [0.012, 0.020, 0.048][i];
      const nightMid = [0.024, 0.038, 0.078][i];
      const nightFog = [0.030, 0.044, 0.082][i];
      this.skyTop[i] = mix(st, nightTop, this.nightFactor);
      this.skyMid[i] = mix(sm, nightMid, this.nightFactor);
      this.fogCol[i] = mix(fg, nightFog, this.nightFactor) + this.lightningFlash * 0.18;
    }

    // Sun & Ambient colors
    const sunDay = [1.28, 1.18, 1.02];
    const sunGold = [1.55, 0.76, 0.34];
    const sunMoon = [0.10, 0.15, 0.28];
    const weatherDim = 1.0 - sat(this.cloudCover * 0.65);
    for (let i = 0; i < 3; i++) {
      const sc = mix(sunDay[i], sunGold[i], dawnDusk * 0.9);
      this.sunCol[i] = mix(sunMoon[i], sc * (0.35 + 0.65 * weatherDim), dayF);
      this.ambCol[i] = mix(0.045 + i * 0.012, this.skyMid[i] * 0.68, 0.18 + 0.82 * dayF);
    }

    // Jeep & traffic headlights turn on automatically at Dusk/Night OR in Dense Fog / Storm!
    const fogHeadlightTrigger = sstep(0.011, 0.016, this.fogDensity);
    const targetHL = sat(max(this.nightFactor * 1.15, max(dawnDusk * 0.55, max(fogHeadlightTrigger, this.stormAmount * 0.85))));
    this.headlightStrength = mix(this.headlightStrength, targetHL, min(1.0, dt * 2.5));
  }

  _isJeepPocketClear(targetDir, targetLaneIdx, lbNow, sBack, sFront) {
    const JEEP_HALF_W = 1.02;
    const candU = this._evalLaneCenterU(lbNow, targetDir, targetLaneIdx);
    for (let i = 0; i < MAX_TRAFFIC; i++) {
      if (!this.vehActive[i]) continue;
      const hw = this._vehHalfWidth(this.vehMesh[i]);
      const hl = this._vehHalfLen(this.vehMesh[i]);
      // Check both current vehicle U and its target lane U if mid-lane-change
      const lbV = this._laneBlendAt(this.vehS[i]);
      const vTargetU = this._evalLaneCenterU(lbV, this.vehDir[i], this.vehTargetLaneIdx[i]);
      const nearLat =
        abs(this.vehLaneU[i] - candU) < JEEP_HALF_W + hw + 0.52 ||
        abs(vTargetU - candU) < JEEP_HALF_W + hw + 0.52;
      if (!nearLat) continue;

      const ds = this.vehS[i] - this.camS;
      if (this.vehDir[i] < 0) {
        // Never move into an oncoming vehicle anywhere in visible sightline!
        if (ds > -30.0 && ds < 340.0) return false;
      } else if (ds + hl > sBack && ds - hl < sFront) {
        return false;
      }
    }
    if (this.policeStage === 1) {
      if (abs(this.policeU - candU) < 2.4 && abs(this.policeS - this.camS) < 90.0) {
        return false;
      }
    }
    return true;
  }

  _canInitiateTwoLanePass(blockerIdx, lbNow) {
    // 1. Pure 2-lane road ahead for 240m (never pass across yellow line into tapers)
    if (lbNow > 0.05) return false;
    if (this._laneBlendAt(this.camS + 120.0) > 0.08) return false;
    if (this._laneBlendAt(this.camS + 240.0) > 0.10) return false;

    // 2. Straight sightline check (avoid sharp blind curves)
    const curveDelta = abs(this._spineDXAt(this.camS) - this._spineDXAt(this.camS + 95.0));
    if (curveDelta > 0.30) return false;
    if (this.policeStage === 1 || this.wildActive) return false;

    // 3. Jeep must be at steady ACC following distance behind blocker (bumper gap 8..34m)
    const bS = this.vehS[blockerIdx];
    const bHL = this._vehHalfLen(this.vehMesh[blockerIdx]);
    const gap = (bS - bHL) - (this.camS + 2.55);
    if (gap < 8.0 || gap > 34.0) return false;

    // 4. Verify 330m clear oncoming horizon and a >=26.5m return merge pocket ahead of blocker
    for (let i = 0; i < MAX_TRAFFIC; i++) {
      if (!this.vehActive[i]) continue;
      const ds = this.vehS[i] - this.camS;
      if (this.vehDir[i] < 0 && ds > -25.0 && ds < 330.0) {
        return false; // Any oncoming traffic in 330m sightline forbids 2-lane pass
      }
      if (i !== blockerIdx && this.vehDir[i] > 0) {
        const otherRear = this.vehS[i] - this._vehHalfLen(this.vehMesh[i]);
        const otherFront = this.vehS[i] + this._vehHalfLen(this.vehMesh[i]);
        if (otherRear < bS + bHL + 26.5 && otherFront > bS - bHL - 6.0) {
          return false; // Tight platoon ahead; wait for pocket to open
        }
      }
    }
    return true;
  }

  _isAILanePocketClear(i, dir, candIdx, lb, jeepCenterU, backMargin, frontMargin) {
    const JEEP_FRONT = 2.55;
    const JEEP_REAR = 2.25;
    const JEEP_HALF_W = 1.02;
    const myHL = this._vehHalfLen(this.vehMesh[i]);
    const myHW = this._vehHalfWidth(this.vehMesh[i]);
    const candU = this._evalLaneCenterU(lb, dir, candIdx);

    if (dir > 0) {
      const jeepLat = myHW + JEEP_HALF_W + 0.72;
      const hitsJeepLane =
        abs(candU - jeepCenterU) < jeepLat ||
        abs(candU - this.driverTargetU) < jeepLat ||
        (this.passingState !== 0 && this.driverTargetLaneIdx === candIdx);
      if (hitsJeepLane) {
        const aheadOfJeep = (this.vehS[i] - myHL) - (this.camS + JEEP_FRONT);
        const behindJeep = (this.camS - JEEP_REAR) - (this.vehS[i] + myHL);
        if (aheadOfJeep < frontMargin && behindJeep < backMargin) {
          return false;
        }
      }
    }
    if (this.policeStage === 1 && abs(candU - this.policeU) < 2.5 && abs(this.vehS[i] - this.policeS) < 75.0) {
      return false;
    }
    for (let j = 0; j < MAX_TRAFFIC; j++) {
      if (i === j || !this.vehActive[j]) continue;
      const oHW = this._vehHalfWidth(this.vehMesh[j]);
      const oHL = this._vehHalfLen(this.vehMesh[j]);
      const lbJ = this._laneBlendAt(this.vehS[j]);
      const jTgtU = this._evalLaneCenterU(lbJ, this.vehDir[j], this.vehTargetLaneIdx[j]);
      if (abs(this.vehLaneU[j] - candU) < myHW + oHW + 0.62 || abs(jTgtU - candU) < myHW + oHW + 0.62) {
        const dAlong = (this.vehS[j] - this.vehS[i]) * dir;
        if (dAlong > -(myHL + oHL + backMargin) && dAlong < myHL + oHL + frontMargin) {
          return false;
        }
      }
    }
    return true;
  }

  _startAILaneChange(i, lb, dir, nextIdx) {
    if (this.vehTargetLaneIdx[i] === nextIdx && this.vehLaneT[i] < 1.0) return;
    // Preserve exact C0 continuity when starting or redirecting a lane change across dynamic road tapers
    const newFromIdx = this.vehLaneT[i] >= 0.5 ? this.vehTargetLaneIdx[i] : this.vehLaneIdx[i];
    const baseFromU = this._evalLaneCenterU(lb, dir, newFromIdx);
    this.vehRedirectOffset[i] = this.vehLaneU[i] - baseFromU;
    this.vehLaneIdx[i] = newFromIdx;
    this.vehTargetLaneIdx[i] = nextIdx;
    this.vehLaneT[i] = 0.0;
  }

  _updateAITraffic(dt, desiredVehicles, jeepCenterU) {
    const JEEP_FRONT = 2.55;
    const JEEP_REAR = 2.25;
    const JEEP_HALF_W = 1.02;
    const needsTaperYield = this.needsTaperYield;
    needsTaperYield.fill(-1);

    // Pass 1: Continuous zero-snap lateral tracking & early (155m) pre-taper zipper merging
    for (let i = 0; i < MAX_TRAFFIC; i++) {
      if (!this.vehActive[i]) continue;
      const dir = this.vehDir[i];
      const s = this.vehS[i];
      const lb = this._laneBlendAt(s);
      const maxOpenAhead = this._minOpenLanesInWindow(s, dir, 155.0) - 1;

      if (this.vehLaneCooldown[i] > 0) {
        this.vehLaneCooldown[i] = max(0.0, this.vehLaneCooldown[i] - dt);
      }

      if (this.vehTargetLaneIdx[i] > maxOpenAhead) {
        const stepInIdx = max(0, this.vehTargetLaneIdx[i] - 1);
        if (this._isAILanePocketClear(i, dir, stepInIdx, lb, jeepCenterU, 11.0, 14.0)) {
          this._startAILaneChange(i, lb, dir, stepInIdx);
          this.vehLaneCooldown[i] = 2.5;
        } else {
          needsTaperYield[i] = stepInIdx;
        }
      }

      this.vehRedirectOffset[i] *= exp(-dt * 5.0);
      if (this.vehLaneT[i] < 1.0) {
        this.vehLaneT[i] = min(1.0, this.vehLaneT[i] + dt / 2.1);
        const uFrom = this._evalLaneCenterU(lb, dir, this.vehLaneIdx[i]);
        const uTo = this._evalLaneCenterU(lb, dir, this.vehTargetLaneIdx[i]);
        this.vehLaneU[i] = mix(uFrom, uTo, sstep(0.0, 1.0, this.vehLaneT[i])) + this.vehRedirectOffset[i];
        if (this.vehLaneT[i] >= 1.0) {
          this.vehLaneIdx[i] = this.vehTargetLaneIdx[i];
        }
      } else {
        this.vehLaneIdx[i] = this.vehTargetLaneIdx[i];
        this.vehLaneU[i] = this._evalLaneCenterU(lb, dir, this.vehLaneIdx[i]) + this.vehRedirectOffset[i];
      }
    }

    // Pass 2: Asymmetric zipper-merge + IDM headway (zero highway dead-stops, zero backward snaps)
    let activeCount = 0;
    for (let i = 0; i < MAX_TRAFFIC; i++) {
      if (!this.vehActive[i]) continue;
      const dir = this.vehDir[i];
      const prevS = this.vehS[i];
      const myHL = this._vehHalfLen(this.vehMesh[i]);
      const myHW = this._vehHalfWidth(this.vehMesh[i]);
      const myU = this.vehLaneU[i];
      const lb = this._laneBlendAt(prevS);
      const myTargetU = this._evalLaneCenterU(lb, dir, this.vehTargetLaneIdx[i]);
      const yieldCandIdx = needsTaperYield[i];
      const yieldCandU = yieldCandIdx >= 0 ? this._evalLaneCenterU(lb, dir, yieldCandIdx) : -999.0;

      let minGap = 9999.0;
      let leaderSpeed = this.vehDesiredSpeed[i];
      let zipperBoost = 1.0;
      let hardLeaderS = 0.0;
      let hardLeaderHL = 0.0;
      let hasHardLeader = false;

      // Check against all other same-direction AI vehicles
      for (let j = 0; j < MAX_TRAFFIC; j++) {
        if (i === j || !this.vehActive[j] || this.vehDir[j] !== dir) continue;
        const oHW = this._vehHalfWidth(this.vehMesh[j]);
        const oHL = this._vehHalfLen(this.vehMesh[j]);
        const latThresh = myHW + oHW + 0.52;
        const overlapsNow = abs(this.vehLaneU[j] - myU) < latThresh;
        const overlapsTgt = this.vehLaneT[i] < 1.0 && abs(this.vehLaneU[j] - myTargetU) < latThresh;
        const dAlong = (this.vehS[j] - prevS) * dir;

        if (yieldCandIdx >= 0 && abs(this.vehLaneU[j] - yieldCandU) < latThresh + 0.5) {
          if (abs(dAlong) < myHL + oHL + 14.0) {
            const jIsAhead = dAlong > 0.05 || (abs(dAlong) <= 0.05 && j < i);
            if (jIsAhead) {
              minGap = min(minGap, 5.5);
              leaderSpeed = min(leaderSpeed, this.vehSpeed[j] * 0.74);
            } else {
              zipperBoost = 1.14;
            }
          }
        }
        if (needsTaperYield[j] === this.vehTargetLaneIdx[i] && dAlong > 0.05 && dAlong < myHL + oHL + 14.0) {
          const gapZip = max(4.5, dAlong - (myHL + oHL));
          if (gapZip < minGap) {
            minGap = gapZip;
            leaderSpeed = this.vehSpeed[j] * 0.84;
          }
        }

        if (!overlapsNow && !overlapsTgt) continue;
        if (dAlong <= 0.2) continue;

        const gap = dAlong - (myHL + oHL);
        if (gap < minGap) {
          minGap = gap;
          leaderSpeed = this.vehSpeed[j];
          if ((overlapsNow || overlapsTgt) && dAlong > myHL * 0.6) {
            hasHardLeader = true;
            hardLeaderS = this.vehS[j];
            hardLeaderHL = oHL;
          }
        }
      }

      // Forward AI vehicles respect & zipper-yield cleanly around the POV Jeep
      if (dir > 0) {
        const latJeep = myHW + JEEP_HALF_W + 0.62;
        const overlapsJeepNow = abs(jeepCenterU - myU) < latJeep;
        const overlapsJeepTgt =
          (this.vehLaneT[i] < 1.0 && abs(jeepCenterU - myTargetU) < latJeep) ||
          ((this.passingState === 2 || this.passingState === 4) && abs(this.driverTargetU - myU) < latJeep);
        const overlapsJeepYield =
          yieldCandIdx >= 0 &&
          (abs(jeepCenterU - yieldCandU) < latJeep + 0.55 || abs(this.driverTargetU - yieldCandU) < latJeep + 0.55);

        const dJeep = this.camS - prevS;
        if (overlapsJeepYield && abs(dJeep) < myHL + JEEP_FRONT + 16.0) {
          if (dJeep >= 0.0) {
            zipperBoost = 1.0;
            minGap = min(minGap, 5.0);
            leaderSpeed = min(leaderSpeed, this.currentSpeed * 0.72);
          } else {
            zipperBoost = 1.12;
          }
        } else if ((overlapsJeepNow || overlapsJeepTgt) && dJeep > 0.25) {
          const gapJ = (this.camS - JEEP_REAR) - (prevS + myHL);
          const jeepMergingIn =
            this.passingState === 4 &&
            this.laneChangeT < 0.72 &&
            this.driverFromLaneIdx > this.driverTargetLaneIdx &&
            dJeep < myHL + JEEP_REAR + 16.0;
          if (jeepMergingIn) {
            minGap = min(minGap, max(4.5, gapJ));
            leaderSpeed = min(leaderSpeed, this.currentSpeed * 0.82);
          } else if (gapJ < minGap) {
            minGap = gapJ;
            leaderSpeed = this.currentSpeed;
            if (overlapsJeepNow && dJeep > JEEP_REAR * 0.5) {
              hasHardLeader = true;
              hardLeaderS = this.camS + (JEEP_FRONT - JEEP_REAR) * 0.5;
              hardLeaderHL = (JEEP_FRONT + JEEP_REAR) * 0.5;
            }
          }
        }
      }

      // Voluntary multi-lane overtake only when >=180m of open corridor exists ahead
      const maxOpenCorridor = this._minOpenLanesInWindow(prevS, dir, 180.0) - 1;
      if (
        yieldCandIdx < 0 &&
        this.vehMesh[i] !== MESH.SEMI_TRUCK &&
        this.vehLaneT[i] >= 1.0 &&
        this.vehLaneCooldown[i] <= 0 &&
        maxOpenCorridor >= 1 &&
        minGap < 22.0 &&
        this.vehDesiredSpeed[i] > leaderSpeed + 1.8
      ) {
        const candIdx = this.vehLaneIdx[i] + 1 <= maxOpenCorridor ? this.vehLaneIdx[i] + 1 : this.vehLaneIdx[i] - 1;
        if (candIdx >= 0 && this._isAILanePocketClear(i, dir, candIdx, lb, jeepCenterU, 18.0, 22.0)) {
          this._startAILaneChange(i, lb, dir, candIdx);
          this.vehLaneCooldown[i] = rr(7.0, 14.0);
        }
      }

      // Smooth proportional IDM velocity regulation (1.00x at safeGap prevents multi-car accordion stops)
      const safeGap = 14.0 + this.vehSpeed[i] * 0.85;
      let targetSpd = this.vehDesiredSpeed[i] * zipperBoost;
      if (minGap < safeGap + 24.0) {
        if (minGap <= safeGap) {
          const brakeRatio = mix(0.72, 1.0, clamp((minGap - 3.5) / max(safeGap - 3.5, 1.0), 0.0, 1.0));
          const emergency = minGap < 3.5 ? clamp((minGap - 0.6) / 2.9, 0.35, 1.0) : 1.0;
          targetSpd = min(targetSpd, leaderSpeed * brakeRatio * emergency);
          this.vehSpeed[i] = mix(this.vehSpeed[i], targetSpd, min(1.0, dt * 7.5));
        } else {
          const blend = (minGap - safeGap) / 24.0;
          targetSpd = mix(min(targetSpd, leaderSpeed), targetSpd, blend);
          this.vehSpeed[i] = mix(this.vehSpeed[i], targetSpd, min(1.0, dt * 3.5));
        }
      } else {
        this.vehSpeed[i] = mix(this.vehSpeed[i], targetSpd, min(1.0, dt * 2.4));
      }

      // Strictly monotonic forward integration + hard physical non-penetration clamp
      let nextS = prevS + dir * this.vehSpeed[i] * dt;
      if (hasHardLeader) {
        const minCenterDist = myHL + hardLeaderHL + 3.4;
        const maxTravelAlong = max(0.0, (hardLeaderS - prevS) * dir - minCenterDist);
        const wantedAlong = (nextS - prevS) * dir;
        if (wantedAlong > maxTravelAlong) {
          nextS = prevS + dir * maxTravelAlong;
          this.vehSpeed[i] = min(this.vehSpeed[i], leaderSpeed);
        }
      }
      this.vehS[i] = nextS;

      const ds = this.vehS[i] - this.camS;
      // Semi-truck wind buffet camera shake when passing alongside safely in adjacent lane
      if (
        this.vehMesh[i] === MESH.SEMI_TRUCK &&
        abs(ds) < 10.5 &&
        abs(this.vehLaneU[i] - jeepCenterU) < 4.9
      ) {
        this.windBuffet = max(this.windBuffet, 0.85);
      }

      if (ds < -46.0 || ds > 320.0) {
        this.vehActive[i] = 0;
      } else {
        activeCount++;
      }
    }

    this.windBuffet = max(0.0, this.windBuffet - dt * 1.4);

    // Spawn new pooled vehicles with road-appropriate headway (suppressing oncoming spawns during 2-lane overtakes!)
    const lockOncomingSpawns =
      (this.passingState !== 0 && (this.driverTargetLaneIdx < 0 || this.driverFromLaneIdx < 0 || this.driverLaneU < 0.2)) ||
      (this.policeStage === 1 && this.policeLaneDir < 0);

    this.trafficSpawnTimer -= dt;
    if (activeCount < desiredVehicles && this.trafficSpawnTimer <= 0) {
      const lbCam = this._laneBlendAt(this.camS);
      for (let i = 0; i < MAX_TRAFFIC; i++) {
        if (this.vehActive[i]) continue;
        const dir = lockOncomingSpawns ? 1 : rnd() < (lbCam < 0.5 ? 0.65 : 0.56) ? 1 : -1;
        const spawnS = this.camS + (dir > 0 ? rr(165.0, 295.0) : rr(255.0, 315.0));
        if (this._spawnVehicleAt(i, spawnS, dir, this._laneBlendAt(spawnS))) {
          activeCount++;
          this.trafficSpawnTimer = lbCam < 0.5 ? rr(1.35, 3.4) : lbCam < 1.5 ? rr(0.55, 1.35) : rr(0.18, 0.55);
        } else {
          this.trafficSpawnTimer = 0.35;
        }
        break;
      }
    }
  }

  _stepSimulation(dt, config, hass) {
    this.time += dt;
    const speedCfg = clamp(Number(config.cruise_speed ?? 1.0), 0.5, 2.0);
    const densCfg = clamp(Number(config.traffic_density ?? 1.0), 0.0, 2.0);
    const swayCfg = clamp(Number(config.camera_sway ?? 1.0), 0.0, 2.0);
    const detailScale =
      config.detail_level === "low" ? 0.55 : config.detail_level === "high" ? 1.35 : 1.0;

    parseHexRgb(config.jeep_color, this.jeepColorRgb, 0);
    this._updateTimeAndWeather(dt, config, hass);

    this.baseCruiseSpeed = 24.0 * speedCfg;
    const JEEP_FRONT = 2.55;
    const JEEP_REAR = 2.25;
    const JEEP_HALF_W = 1.02;

    const lbNow = this._laneBlendAt(this.camS);
    const openFwdNow = this._openLaneCount(lbNow, 1);
    const nFwdLanes = this._minOpenLanesInWindow(this.camS, 1, 130.0);
    const nPassCorridor = this._minOpenLanesInWindow(this.camS, 1, 185.0);
    const defaultCruiseIdx = nFwdLanes >= 3 ? 1 : 0; // Middle lane on 6-lane, outer right lane on 2/3-lane

    let taperMergeYieldSpeed = 9999.0;
    this.laneRedirectOffset *= exp(-dt * 5.0);

    const startJeepMerge = (fromLane, toLane, blink, keepPassSpeed) => {
      const fromDir = fromLane < 0 ? -1 : 1;
      const fromIdx = fromLane < 0 ? 0 : fromLane;
      const baseFromU = this._evalLaneCenterU(lbNow, fromDir, fromIdx);
      this.laneRedirectOffset = this.driverLaneU - baseFromU;
      this.driverFromLaneIdx = fromLane;
      this.driverTargetLaneIdx = toLane;
      this.laneChangeT = 0.0;
      this.blinkerDir = blink;
      this.preMergeSignalTimer = 0.0;
      this.maintainPassSpeedOnMerge = Boolean(keepPassSpeed);
    };

    // --- Zero-Snap C1 Jeep Lane-Keeping & Real-World Overtaking State Machine ---
    if (this.passingState === 0) {
      this.maintainPassSpeedOnMerge = false;
      this.preMergeSignalTimer = 0.0;

      // Smoothly merge inward before 3-lane / 6-lane tapers close, or onto middle interstate lane
      if (this.driverLaneIdx >= nFwdLanes) {
        const retIdx = max(0, nFwdLanes - 1);
        this.passingState = 4;
        startJeepMerge(this.driverLaneIdx, retIdx, 1, false);
      } else if (nPassCorridor >= 3 && this.driverLaneIdx === 0 && this._isJeepPocketClear(1, 1, lbNow, -26.0, 34.0)) {
        this.passingState = 4;
        startJeepMerge(0, 1, -1, false);
      } else {
        this.driverTargetLaneIdx = this.driverLaneIdx;
        const targetCruiseU = this._evalLaneCenterU(lbNow, 1, this.driverLaneIdx) + this.laneRedirectOffset;
        this.driverTargetU = targetCruiseU;
        this.driverLaneU = mix(this.driverLaneU, targetCruiseU, min(1.0, dt * 6.0));
      }

      // Scan ahead in Jeep's lane for slower leader within 36m bumper-to-bumper
      let blockerIdx = -1;
      let minBumperGap = 36.0;
      if (this.passingState === 0) {
        for (let i = 0; i < MAX_TRAFFIC; i++) {
          if (!this.vehActive[i] || this.vehDir[i] < 0) continue;
          const hw = this._vehHalfWidth(this.vehMesh[i]);
          if (abs(this.vehLaneU[i] - this.driverLaneU) >= JEEP_HALF_W + hw + 0.45) continue;
          if (this.vehS[i] <= this.camS + 1.5) continue;
          const hl = this._vehHalfLen(this.vehMesh[i]);
          const gap = (this.vehS[i] - hl) - (this.camS + JEEP_FRONT);
          if (gap > -1.0 && gap < minBumperGap && this.vehSpeed[i] < this.baseCruiseSpeed * 0.97) {
            minBumperGap = gap;
            blockerIdx = i;
          }
        }
      }

      if (blockerIdx >= 0 && this.passingState === 0) {
        if (nPassCorridor >= 2) {
          // Multi-lane highway: pass strictly in a verified 185m-open same-direction lane
          let passIdx = -1;
          if (this.driverLaneIdx + 1 < nPassCorridor && this._isJeepPocketClear(1, this.driverLaneIdx + 1, lbNow, -22.0, 42.0)) {
            passIdx = this.driverLaneIdx + 1;
          } else if (this.driverLaneIdx - 1 >= 0 && this._isJeepPocketClear(1, this.driverLaneIdx - 1, lbNow, -22.0, 42.0)) {
            passIdx = this.driverLaneIdx - 1;
          }
          if (passIdx >= 0) {
            this.passingState = 1;
            this.passingTimer = 0.75;
            this.blinkerDir = passIdx > this.driverLaneIdx ? -1 : 1;
            this.overtakeTargetIdx = blockerIdx;
            this.driverFromLaneIdx = this.driverLaneIdx;
            this.driverTargetLaneIdx = passIdx;
            if (config.enable_look_around !== false && this.blinkerDir < 0 && this.nightJumpPending === 0) {
              this.lookTargetYaw = 0.24;
              this.lookTargetPitch = -0.05;
              this.lookState = 1;
              this.lookHoldTimer = 0.85;
            }
          }
        } else if (openFwdNow === 1) {
          // Single-lane road: roll once per encountered slower vehicle (~7.5% chance to cross
          // yellow centerline when safe; 92.5% follow traffic flow until multi-lane opens).
          if (this.vehTwoLaneDecision[blockerIdx] === 0 && minBumperGap <= 34.0) {
            this.vehTwoLaneDecision[blockerIdx] =
              this._nextPassRand() < TWO_LANE_PASS_CHANCE ? 2 : 1;
          }
          if (
            this.vehTwoLaneDecision[blockerIdx] === 2 &&
            this._canInitiateTwoLanePass(blockerIdx, lbNow)
          ) {
            this.passingState = 1;
            this.passingTimer = 0.65;
            this.blinkerDir = -1;
            this.overtakeTargetIdx = blockerIdx;
            this.driverFromLaneIdx = 0;
            this.driverTargetLaneIdx = -1; // Oncoming lane 0
            if (config.enable_look_around !== false && this.nightJumpPending === 0) {
              this.lookTargetYaw = 0.22;
              this.lookTargetPitch = -0.04;
              this.lookState = 1;
              this.lookHoldTimer = 0.75;
            }
          }
        }
      }
    } else if (this.passingState === 1) {
      // Signaling & mirror-check phase: continuously re-verify target lane before pulling out!
      const fromU = this._evalLaneCenterU(lbNow, 1, max(0, this.driverFromLaneIdx)) + this.laneRedirectOffset;
      this.driverLaneU = mix(this.driverLaneU, fromU, min(1.0, dt * 6.0));
      const stillSafe =
        this.driverTargetLaneIdx < 0
          ? this.overtakeTargetIdx >= 0 &&
            this.vehActive[this.overtakeTargetIdx] &&
            this._canInitiateTwoLanePass(this.overtakeTargetIdx, lbNow)
          : this.driverTargetLaneIdx < nPassCorridor &&
            this._isJeepPocketClear(1, this.driverTargetLaneIdx, lbNow, -20.0, 36.0);

      if (!stillSafe) {
        // Cancel signal safely and remain behind leader under ACC
        this.passingState = 0;
        this.blinkerDir = 0;
        this.driverTargetLaneIdx = max(0, this.driverFromLaneIdx);
        this.overtakeTargetIdx = -1;
      } else {
        this.passingTimer -= dt;
        if (this.passingTimer <= 0) {
          if (this.driverTargetLaneIdx < 0 && this.overtakeTargetIdx >= 0) {
            this.vehTwoLaneDecision[this.overtakeTargetIdx] = 1;
          }
          this.passingState = 2;
          startJeepMerge(this.driverFromLaneIdx, this.driverTargetLaneIdx, this.blinkerDir, false);
        }
      }
    } else if (this.passingState === 2) {
      // Smoothly steering into passing lane (with C0 redirect if lane tapers or oncoming appears)
      const toDir = this.driverTargetLaneIdx < 0 ? -1 : 1;
      const toIdx = this.driverTargetLaneIdx < 0 ? 0 : this.driverTargetLaneIdx;
      const fromU = this._evalLaneCenterU(lbNow, 1, max(0, this.driverFromLaneIdx));
      const toU = this._evalLaneCenterU(lbNow, toDir, toIdx);

      let abortPass = false;
      if (toDir < 0) {
        if (lbNow > 0.12) abortPass = true;
        for (let i = 0; i < MAX_TRAFFIC && !abortPass; i++) {
          if (this.vehActive[i] && this.vehDir[i] < 0) {
            const ds = this.vehS[i] - this.camS;
            if (ds > -10.0 && ds < 230.0) abortPass = true;
          }
        }
      } else if (toIdx >= nFwdLanes) {
        abortPass = true;
      }

      if (abortPass) {
        const retIdx = toDir < 0 ? 0 : min(max(0, this.driverFromLaneIdx), nFwdLanes - 1);
        const newFrom = this.laneChangeT >= 0.5 ? this.driverTargetLaneIdx : this.driverFromLaneIdx;
        this.passingState = 4;
        startJeepMerge(newFrom, retIdx, 1, false);
      } else {
        this.laneChangeT = min(1.0, this.laneChangeT + dt / this.laneChangeDur);
        this.driverFromU = fromU;
        this.driverTargetU = toU;
        this.driverLaneU = mix(fromU, toU, sstep(0.0, 1.0, this.laneChangeT)) + this.laneRedirectOffset;
        if (this.laneChangeT >= 1.0) {
          this.passingState = 3;
          this.driverLaneIdx = this.driverTargetLaneIdx;
          this.blinkerDir = 0;
          this.preMergeSignalTimer = 0.0;
          this.passingTimer = toDir < 0 ? 6.5 : 15.0;
        }
      }
    } else if (this.passingState === 3) {
      // Accelerating past slower vehicle(s) in passing lane (never clamping curIdx to lookahead!)
      const inOncoming = this.driverLaneIdx < 0;
      const curDir = inOncoming ? -1 : 1;
      const curIdx = inOncoming ? 0 : this.driverLaneIdx;
      const laneTaperingAhead = !inOncoming && this.driverLaneIdx >= nFwdLanes;
      if (laneTaperingAhead) {
        this.passingTimer = 0;
      }
      const laneCenterU = this._evalLaneCenterU(lbNow, curDir, curIdx) + this.laneRedirectOffset;
      this.driverLaneU = mix(this.driverLaneU, laneCenterU, min(1.0, dt * 8.0));
      this.driverTargetU = laneCenterU;
      this.passingTimer -= dt;

      const idx = this.overtakeTargetIdx;
      const targetCleared =
        idx < 0 ||
        !this.vehActive[idx] ||
        (this.camS - JEEP_REAR) - (this.vehS[idx] + this._vehHalfLen(this.vehMesh[idx])) > 9.0;

      const returnIdx = laneTaperingAhead
        ? max(0, min(this.driverLaneIdx - 1, nFwdLanes - 1))
        : min(defaultCruiseIdx, nFwdLanes - 1);
      // Require 52m forward clearance for voluntary merges so closely spaced platoons are passed together!
      const platoonPocketClear = this._isJeepPocketClear(1, returnIdx, lbNow, -10.0, 52.0);
      const tightPocketClear = this._isJeepPocketClear(1, returnIdx, lbNow, -10.0, 14.0);
      const returnBlink = inOncoming || returnIdx < curIdx ? 1 : -1;

      // Emergency return on 2-lane if an oncoming car ever gets within 185m
      let oncomingUrgent = false;
      if (inOncoming) {
        if (lbNow > 0.14) oncomingUrgent = true;
        for (let i = 0; i < MAX_TRAFFIC; i++) {
          if (this.vehActive[i] && this.vehDir[i] < 0) {
            const ds = this.vehS[i] - this.camS;
            if (ds > 0.0 && ds < 185.0) oncomingUrgent = true;
          }
        }
      }

      if (laneTaperingAhead || oncomingUrgent) {
        this.passingState = 4;
        startJeepMerge(this.driverLaneIdx, returnIdx, returnBlink, !laneTaperingAhead && platoonPocketClear);
      } else if ((targetCleared && platoonPocketClear) || (this.passingTimer <= 0 && tightPocketClear) || (this.preMergeSignalTimer > 0.0 && platoonPocketClear)) {
        // Real-world ~0.55s pre-merge turn-signal lead-in at full passing speed before steering back
        this.blinkerDir = returnBlink;
        this.preMergeSignalTimer += dt;
        if (this.preMergeSignalTimer >= 0.55) {
          this.passingState = 4;
          startJeepMerge(this.driverLaneIdx, returnIdx, returnBlink, platoonPocketClear);
        }
      } else {
        this.preMergeSignalTimer = 0.0;
        this.blinkerDir = 0;
      }
    } else if (this.passingState === 4) {
      // Smoothly merging back into cruising lane (maintaining full passing speed until merge completes!)
      const retIdx = min(max(0, this.driverTargetLaneIdx), nFwdLanes - 1);
      if (retIdx !== this.driverTargetLaneIdx) {
        const newFrom = this.laneChangeT >= 0.5 ? this.driverTargetLaneIdx : this.driverFromLaneIdx;
        startJeepMerge(newFrom, retIdx, 1, false);
      }
      const fromDir = this.driverFromLaneIdx < 0 ? -1 : 1;
      const fromIdx = fromDir < 0 ? 0 : this.driverFromLaneIdx;
      const fromU = this._evalLaneCenterU(lbNow, fromDir, fromIdx);
      const toU = this._evalLaneCenterU(lbNow, 1, retIdx);

      const pocketClear = this._isJeepPocketClear(1, retIdx, lbNow, -8.5, 11.5);
      if (!pocketClear && fromDir > 0 && this.laneChangeT < 0.72) {
        this.maintainPassSpeedOnMerge = false;
        for (let i = 0; i < MAX_TRAFFIC; i++) {
          if (!this.vehActive[i] || this.vehDir[i] <= 0) continue;
          if (abs(this.vehLaneU[i] - toU) < 2.8) {
            const hl = this._vehHalfLen(this.vehMesh[i]);
            const ds = this.vehS[i] - this.camS;
            if (ds >= 0.25 && ds - hl < 12.5) {
              taperMergeYieldSpeed = min(taperMergeYieldSpeed, this.vehSpeed[i] * 0.78);
            }
          }
        }
      }

      const canAdvanceMerge = fromDir < 0 || pocketClear || this.laneChangeT >= 0.72;
      if (canAdvanceMerge) {
        this.laneChangeT = min(1.0, this.laneChangeT + dt / this.laneChangeDur);
      }
      this.driverFromU = fromU;
      this.driverTargetU = toU;
      this.driverLaneU = mix(fromU, toU, sstep(0.0, 1.0, this.laneChangeT)) + this.laneRedirectOffset;
      if (this.laneChangeT >= 1.0) {
        this.passingState = 0;
        this.driverLaneIdx = retIdx;
        this.driverLaneU = toU + this.laneRedirectOffset;
        this.blinkerDir = 0;
        this.overtakeTargetIdx = -1;
        this.maintainPassSpeedOnMerge = false;
      }
    }

    // Blinker pulse (~1.85 Hz)
    if (this.blinkerDir !== 0) {
      this.blinkerPhase = (this.blinkerPhase + dt * 1.85) % 1.0;
    } else {
      this.blinkerPhase = 0.0;
    }

    // --- Strictly Monotonic Bumper-to-Bumper Adaptive Cruise Control ---
    this._updateHazards(dt, lbNow);
    const prevCamS = this.camS;
    const jeepCenterU = this.driverLaneU + this.swerveOffset;

    const keepPassBoost =
      this.passingState === 2 ||
      this.passingState === 3 ||
      (this.passingState === 4 && this.maintainPassSpeedOnMerge && taperMergeYieldSpeed > 900.0);
    const isTwoLanePass =
      this.driverTargetLaneIdx < 0 ||
      this.driverLaneIdx < 0 ||
      (this.passingState === 4 && this.driverFromLaneIdx < 0);
    const passBoost = keepPassBoost ? (isTwoLanePass ? 1.34 : 1.24) : 1.0;
    let desiredSpeed = min(
      taperMergeYieldSpeed,
      this.baseCruiseSpeed * passBoost * (1.0 - this.brakeFactor * 0.55)
    );

    let hardLeaderIdx = -1;
    let minFrontGap = 9999.0;
    let frontLeaderSpd = desiredSpeed;

    const holdMergeSpeed = this.passingState === 4 && this.maintainPassSpeedOnMerge;

    for (let i = 0; i < MAX_TRAFFIC; i++) {
      if (!this.vehActive[i] || this.vehDir[i] <= 0) continue;
      const hw = this._vehHalfWidth(this.vehMesh[i]);
      const hl = this._vehHalfLen(this.vehMesh[i]);
      const latMargin = JEEP_HALF_W + hw + 0.42;
      const ds = this.vehS[i] - prevCamS;

      // Gently open a zipper pocket when an ahead vehicle in a closing lane must merge into Jeep's lane
      if (
        !holdMergeSpeed &&
        (this.needsTaperYield[i] === this.driverTargetLaneIdx ||
          (this.vehTargetLaneIdx[i] >= nFwdLanes && this.vehTargetLaneIdx[i] - 1 === this.driverTargetLaneIdx)) &&
        ds > 0.25 &&
        ds < hl + JEEP_FRONT + 15.0
      ) {
        const gapZip = max(6.0, ds - (hl + JEEP_FRONT));
        if (gapZip < minFrontGap) {
          minFrontGap = gapZip;
          frontLeaderSpd = this.vehSpeed[i] * 0.86;
        }
      }

      const overlapsCurrent = abs(this.vehLaneU[i] - jeepCenterU) < latMargin;
      const overlapsTarget =
        (this.passingState === 2 || this.passingState === 4) &&
        this.laneChangeT > 0.28 &&
        abs(this.vehLaneU[i] - this.driverTargetU) < latMargin;
      if (!overlapsCurrent && !overlapsTarget) continue;

      // Strictly forward leaders only (never classify vehicles beside/behind Jeep as front leaders!)
      if (this.vehS[i] > prevCamS + 2.0) {
        const gap = (this.vehS[i] - hl) - (prevCamS + JEEP_FRONT);
        if (gap < minFrontGap) {
          minFrontGap = gap;
          frontLeaderSpd = this.vehSpeed[i];
          if (overlapsCurrent && this.vehS[i] - hl > prevCamS + JEEP_FRONT) {
            hardLeaderIdx = i;
          }
        }
      }
    }

    const desiredAccGap = 12.0 + frontLeaderSpd * 0.50;
    if (minFrontGap <= desiredAccGap) {
      const ratio = mix(0.74, 1.0, clamp((minFrontGap - 3.5) / max(desiredAccGap - 3.5, 1.0), 0.0, 1.0));
      const emergency = minFrontGap < 3.5 ? clamp((minFrontGap - 0.8) / 2.7, 0.35, 1.0) : 1.0;
      const accSpeedCap = frontLeaderSpd * ratio * emergency;
      this.brakeFactor = max(this.brakeFactor, clamp((desiredAccGap - minFrontGap) * 0.045, 0.0, 0.45));
      desiredSpeed = min(desiredSpeed, accSpeedCap);
      this.currentSpeed = mix(
        this.currentSpeed,
        desiredSpeed,
        min(1.0, dt * (desiredSpeed < this.currentSpeed ? 7.5 : 2.8))
      );
    } else if (!holdMergeSpeed && minFrontGap < desiredAccGap + 26.0) {
      const t = (minFrontGap - desiredAccGap) / 26.0;
      const accSpeedCap = mix(frontLeaderSpd, desiredSpeed, t);
      desiredSpeed = min(desiredSpeed, accSpeedCap);
      const rate = taperMergeYieldSpeed < 900.0 ? 7.5 : desiredSpeed < this.currentSpeed ? 3.8 : 2.8;
      this.currentSpeed = mix(this.currentSpeed, desiredSpeed, min(1.0, dt * rate));
    } else {
      const rate = taperMergeYieldSpeed < 900.0 ? 7.5 : desiredSpeed < this.currentSpeed ? 2.2 : 2.8;
      this.currentSpeed = mix(this.currentSpeed, desiredSpeed, min(1.0, dt * rate));
    }

    this.brakeFactor = max(0.0, this.brakeFactor - dt * 0.75);
    this.camS = prevCamS + this.currentSpeed * dt;

    // Monotonic physical non-penetration guard for POV Jeep (never steps camS backward!)
    if (hardLeaderIdx >= 0 && this.vehActive[hardLeaderIdx]) {
      const hl = this._vehHalfLen(this.vehMesh[hardLeaderIdx]);
      const maxAllowedCamS = max(prevCamS, this.vehS[hardLeaderIdx] - hl - JEEP_FRONT - 3.0);
      if (this.camS > maxAllowedCamS) {
        this.camS = maxAllowedCamS;
        this.currentSpeed = min(this.currentSpeed, this.vehSpeed[hardLeaderIdx]);
      }
    }

    this._rebaseOriginIfNeeded(detailScale);

    // Update road chunk ring buffer for any newly entered chunks
    const firstChunkIdx = floor(this.camS / CHUNK_LEN) - 3;
    for (let i = 0; i < N_CHUNKS; i++) {
      const idx = firstChunkIdx + i;
      const slot = ((idx % N_CHUNKS) + N_CHUNKS) % N_CHUNKS;
      const cs = idx * CHUNK_LEN;
      if (this.chunkSlotsS[slot] !== cs) {
        this.chunkSlotsS[slot] = cs;
        this._buildChunkAtSlot(slot, cs, detailScale);
      }
    }

    // Update AI Traffic with IDM headway, taper-merging & hard non-penetration
    const roadCapScale = lbNow < 0.5 ? 0.52 : lbNow < 1.5 ? 0.78 : 1.15;
    const desiredVehicles = Math.min(MAX_TRAFFIC, Math.round(12 * densCfg * roadCapScale));
    this._updateAITraffic(dt, desiredVehicles, this.driverLaneU + this.swerveOffset);

    // Rain Puddles & Hero Script Director (45-120s Cooldown)
    if (this.wetness > 0.25 && config.enable_hero_events !== false) {
      this.puddleSpawnTimer -= dt * (0.5 + this.rainAmount * 1.4);
      if (this.puddleSpawnTimer <= 0) {
        this.puddleSpawnTimer = rr(8.0, 18.0);
        this._spawnHazard(2, this.camS + rr(95.0, 165.0), this.driverTargetU + rr(-0.30, 0.30), rr(1.6, 2.5));
      }
    }

    this._updateHeroDirector(dt, config, lbNow, nPassCorridor);
    this._updateWipersAndDroplets(dt);
    this._updateLookAroundAndRig(dt, config, swayCfg);
    this._resolveNightVignetteJump(dt, config);
    this._updateMirrorDots();

    // Populate Jeep digital dashboard cluster uniform (speedometer + MPH/KMH)
    const isKmh = hass?.config?.unit_system?.length === "km";
    const rawDisplaySpd = this.currentSpeed * (isKmh ? 3.6 : 2.236936);
    if (abs(rawDisplaySpd - this.displayedSpeed) > 12.0) {
      this.displayedSpeed = rawDisplaySpd;
    } else {
      this.displayedSpeed = mix(this.displayedSpeed, rawDisplaySpd, min(1.0, dt * 4.5));
    }
    this.dashReadout[0] = Math.round(this.displayedSpeed);
    this.dashReadout[1] = isKmh ? 1.0 : 0.0;
    this.dashReadout[2] = 0.0;
    this.dashReadout[3] = 0.0;
  }

  _resolveNightVignetteJump(dt, config) {
    void dt;
    if ((config.time_mode || "cycle") !== "cycle" || this.nightJumpPending === 0) return;
    const isDeepNight = this.clockHours >= 20.0 || this.clockHours < 5.58;
    if (!isDeepNight) {
      this.nightJumpPending = 0;
      this.nightJumpApplied = false;
      return;
    }
    if (!this.nightJumpApplied) {
      const hiddenByBlink = this.blinkClosure >= 0.98;
      const hiddenByGaze = this.nightJumpPending !== 3 && this._isClusterOffScreen();
      // Gaze-evoked saccadic blink fallback if ultra-tall viewport keeps bezel corner near edge
      if (!hiddenByGaze && this.nightJumpPending !== 3 && this.nightVignetteElapsed > 1.05 && this.blinkPhase === 0.0) {
        this.blinkPhase = 0.001;
      }
      if (hiddenByBlink || hiddenByGaze) {
        const hoursToPreDawn =
          this.clockHours >= 20.0 ? (24.0 - this.clockHours) + 5.58 : 5.58 - this.clockHours;
        const jumpHrs = min(3.15, max(0.0, hoursToPreDawn - 0.22));
        this.clockHours = (this.clockHours + jumpHrs) % 24.0;
        if (hiddenByBlink) {
          this.solarClockHours = this.clockHours;
        }
        this.nightJumpApplied = true;
      }
    }
    const gazeDone = this.nightJumpPending === 3 || this.lookState === 0;
    if (this.nightJumpApplied && gazeDone && this.blinkPhase === 0.0) {
      this.nightJumpPending = 0;
      this.nightSegmentTimer = rr(9.0, 12.0);
    }
  }

  _spawnHazard(type, s, u, rad) {
    for (let i = 0; i < MAX_HAZARDS; i++) {
      if (!this.hazActive[i]) {
        this.hazActive[i] = 1;
        this.hazType[i] = type;
        this.hazTriggered[i] = 0;
        this.hazS[i] = s;
        this.hazU[i] = u;
        this.hazRadius[i] = rad;
        return;
      }
    }
  }

  _updateHazards(dt, lbNow) {
    void lbNow;
    this.swerveTarget = mix(this.swerveTarget, 0.0, min(1.0, dt * 3.0));
    for (let i = 0; i < MAX_HAZARDS; i++) {
      if (!this.hazActive[i]) continue;
      const ds = this.hazS[i] - this.camS;
      if (ds < -18.0) {
        this.hazActive[i] = 0;
        continue;
      }
      if (this.hazType[i] === 1 && !this.hazTriggered[i] && ds < 25.0 && ds > 4.0) {
        // Pothole ahead: bounded in-lane micro-swerve (+-0.46m) so Jeep stays strictly inside its lane
        if (abs(this.hazU[i] - this.driverLaneU) < 1.1) {
          this.hazTriggered[i] = 1;
          this.swerveTarget = this.hazU[i] >= this.driverLaneU ? -0.46 : 0.46;
        }
      } else if (this.hazType[i] === 2 && !this.hazTriggered[i] && abs(ds) < 2.2) {
        // Puddle splash!
        if (abs(this.hazU[i] - (this.driverLaneU + this.swerveOffset)) < this.hazRadius[i] + 0.7) {
          this.hazTriggered[i] = 1;
          this._triggerWindshieldSplash();
        }
      }
    }
    this.swerveTarget = clamp(this.swerveTarget, -0.48, 0.48);
    this.swerveOffset = mix(this.swerveOffset, this.swerveTarget, min(1.0, dt * 5.2));
  }

  _updateHeroDirector(dt, config, lbNow, nFwdLanes) {
    this.policeRedGlow = 0.0;
    this.policeBlueGlow = 0.0;

    // Advance active 2-stage Police Chase -> Traffic Stop
    if (this.policeStage === 1) {
      const pLb = this._laneBlendAt(this.policeS);
      const pOpen = this._openLaneCount(pLb, this.policeLaneDir);
      if (this.policeLaneDir > 0 && this.policeLaneIdx >= pOpen) {
        this.policeLaneIdx = max(0, pOpen - 1);
      }
      let targetPoliceU = this._evalLaneCenterU(pLb, this.policeLaneDir, this.policeLaneIdx);
      if (this.policeLaneDir > 0 && pOpen < 2 && abs(this.policeS - this.camS) < 16.0) {
        targetPoliceU = -1.76;
      }
      this.policeU = mix(this.policeU, targetPoliceU, min(1.0, dt * 8.0));

      // Check for civilian traffic ahead of cruiser: switch open lane or regulate speed to never clip!
      let cruiserMaxSpd = this.baseCruiseSpeed * 1.65;
      for (let i = 0; i < MAX_TRAFFIC; i++) {
        if (!this.vehActive[i]) continue;
        if (abs(this.vehLaneU[i] - this.policeU) < 2.25) {
          const gap = (this.vehS[i] - this._vehHalfLen(this.vehMesh[i])) - (this.policeS + 2.45);
          if (gap > -3.0 && gap < 38.0) {
            if (this.policeLaneDir > 0 && pOpen >= 2) {
              // Pick another open forward lane not occupied by Jeep right alongside
              const altIdx = (this.policeLaneIdx + 1) % pOpen;
              const altU = this._evalLaneCenterU(pLb, 1, altIdx);
              if (abs(altU - this.driverLaneU) > 2.3 || abs(this.policeS - this.camS) > 15.0) {
                this.policeLaneIdx = altIdx;
              } else {
                cruiserMaxSpd = min(cruiserMaxSpd, this.vehSpeed[i] * 0.94);
              }
            } else if (this.vehDir[i] > 0) {
              cruiserMaxSpd = min(cruiserMaxSpd, this.vehSpeed[i] * 0.94);
            }
          }
        }
      }
      if (abs(this.policeU - this.driverLaneU) < 2.35 && this.policeS < this.camS + 2.0) {
        const gapJeep = (this.camS - 2.25) - (this.policeS + 2.45);
        if (gapJeep < 28.0) {
          if (this.policeLaneDir > 0 && pOpen >= 2) {
            const altIdx = (this.policeLaneIdx + 1) % pOpen;
            if (altIdx !== this.driverLaneIdx) this.policeLaneIdx = altIdx;
          }
          cruiserMaxSpd = min(cruiserMaxSpd, this.currentSpeed * clamp(gapJeep / 18.0, 0.65, 0.94));
        }
      }

      this.policeSpeed = mix(this.policeSpeed, cruiserMaxSpd, min(1.0, dt * 6.5));
      const prevPS = this.policeS;
      this.policeS += this.policeSpeed * dt;
      if (abs(this.policeU - this.driverLaneU) < 2.15 && prevPS < this.camS - 5.5) {
        this.policeS = min(this.policeS, this.camS - 8.5);
      }

      const ds = this.policeS - this.camS;
      const prox = exp(-(ds * ds) / 1400.0);
      const redOn = sin(this.time * 22.0) > 0 ? 1.0 : 0.0;
      this.policeRedGlow = prox * redOn * 0.95;
      this.policeBlueGlow = prox * (1.0 - redOn) * 0.95;

      if (ds > 240.0) {
        // Transition to Stage 2 countdown (30-60s further down the road)
        this.policeStage = 2;
        this.policeStopCountdown = rr(30.0, 56.0);
      }
    } else if (this.policeStage === 2) {
      this.policeStopCountdown -= dt;
      if (this.policeStopCountdown <= 0) {
        const stopS = this.camS + 265.0;
        if (this._bridgeFactor(stopS) < 0.1) {
          this._evalSpineRebased(stopS, this.spineTmp);
          const hw = this.spineTmp[5];
          this.policeStage = 3;
          this.pulledOverS = stopS + 7.5;
          this.pulledOverU = hw + 1.55;
          this.policeS = stopS;
          this.policeU = hw + 1.45;
        } else {
          this.policeStopCountdown = 8.0;
        }
      }
    } else if (this.policeStage === 3) {
      const ds = this.policeS - this.camS;
      const prox = exp(-(ds * ds) / 900.0);
      const redOn = sin(this.time * 22.0) > 0 ? 1.0 : 0.0;
      this.policeRedGlow = prox * redOn * 0.55;
      this.policeBlueGlow = prox * (1.0 - redOn) * 0.55;
      if (ds < -38.0) {
        this.policeStage = 0;
      }
    }

    // Advance Low-Flying Aircraft
    if (this.planeActive) {
      this.planeX += this.planeVx * dt;
      this.planeS += this.planeVs * dt;
      if (abs(this.planeX) > 260.0 || this.planeS - this.camS < -80.0) {
        this.planeActive = 0;
      }
    }

    // Advance Wildlife Crossing
    if (this.wildActive) {
      this.wildU += this.wildDir * this.wildSpeed * dt;
      const ds = this.wildS - this.camS;
      if (ds > 6.0 && ds < 54.0 && abs(this.wildU) < 8.5) {
        // Jeep gently brakes (nose pitch) and nudges slightly within its lane!
        this.brakeFactor = max(this.brakeFactor, 0.58);
        this.swerveTarget = clamp(-this.wildDir * 0.44, -0.46, 0.46);
      }
      if (abs(this.wildU) > 24.0 || ds < -20.0) {
        this.wildActive = 0;
      }
    }

    if (config.enable_hero_events === false) return;

    this.heroCooldown -= dt;
    if (this.heroCooldown > 0) return;
    this.heroCooldown = rr(45.0, 115.0);

    const roll = rnd();
    const bm = this.biomeBlend > 0.5 ? this.biomeTo : this.biomeFrom;

    if (roll < 0.28 && this.policeStage === 0 && this.passingState === 0) {
      // Event 1: Police Chase Stage 1 in a verified 340m-clear passing lane corridor
      let canLaunchPolice = false;
      let pDir = 1;
      let pIdx = 0;
      const launchS = this.camS - 68.0;
      if (nFwdLanes >= 2) {
        pDir = 1;
        pIdx = this.driverLaneIdx + 1 < nFwdLanes ? this.driverLaneIdx + 1 : max(0, this.driverLaneIdx - 1);
        canLaunchPolice =
          pIdx !== this.driverLaneIdx &&
          this._minOpenLanesInWindow(launchS, 1, 340.0) > pIdx &&
          this._isJeepPocketClear(1, pIdx, lbNow, -75.0, 60.0);
      } else if (lbNow < 0.06 && this._laneBlendAt(this.camS + 200.0) < 0.1) {
        // 2-lane road: only launch if entire oncoming horizon is clear
        pDir = -1;
        pIdx = 0;
        canLaunchPolice = true;
        for (let i = 0; i < MAX_TRAFFIC; i++) {
          if (this.vehActive[i] && this.vehDir[i] < 0 && this.vehS[i] - this.camS > -35.0) {
            canLaunchPolice = false;
            break;
          }
        }
      }
      if (canLaunchPolice) {
        this.policeStage = 1;
        this.policeLaneDir = pDir;
        this.policeLaneIdx = pIdx;
        this.policeS = launchS;
        this.policeU = this._evalLaneCenterU(this._laneBlendAt(this.policeS), pDir, pIdx);
        this.policeSpeed = this.baseCruiseSpeed * 1.65;
        if (config.enable_look_around !== false && this.nightJumpPending === 0) {
          this.lookTargetYaw = -0.18;
          this.lookTargetPitch = 0.14;
          this.lookState = 1;
          this.lookHoldTimer = 2.1;
        }
        return;
      }
    }

    if (roll < 0.56 && !this.planeActive) {
      // Event 2: Low-Flying Aircraft banking overhead across windshield
      const fromLeft = rnd() < 0.5 ? -1 : 1;
      this.planeActive = 1;
      this.planeX = fromLeft * 185.0;
      this.planeY = rr(48.0, 74.0);
      this.planeS = this.camS + rr(145.0, 210.0);
      this.planeVx = -fromLeft * rr(36.0, 48.0);
      this.planeVs = rr(-10.0, 8.0);
      this.planeYaw = atan2(-this.planeVx, -this.planeVs);
    } else if (roll < 0.80 && !this.wildActive && bm <= 2 && this._bridgeFactor(this.camS + 68) < 0.1) {
      // Event 3: Wildlife Crossing (Forest / Country / Tropics)
      const dir = rnd() < 0.5 ? 1 : -1;
      this.wildActive = 1;
      this.wildS = this.camS + 66.0;
      this.wildU = -dir * 11.5;
      this.wildDir = dir;
      this.wildSpeed = rr(5.2, 6.8);
    } else {
      // Event 4: Pothole or Puddle Road Hazard
      const isPuddle = this.wetness > 0.18 || rnd() < 0.45;
      this._spawnHazard(
        isPuddle ? 2 : 1,
        this.camS + rr(80.0, 125.0),
        this.driverLaneU + rr(-0.22, 0.22),
        isPuddle ? rr(1.8, 2.6) : rr(0.55, 0.8)
      );
    }
  }

  _updateWipersAndDroplets(dt) {
    // Wiper mode: continuous fast in storm, intermittent in light rain, or bonus sweeps after puddle
    let sweepSpeed = 0.0;
    if (this.stormAmount > 0.35) {
      sweepSpeed = 1.95;
    } else if (this.rainAmount > 0.15) {
      // Intermittent cycle: 1 sweep every ~3.4s
      const cyc = this.time % 3.4;
      if (cyc < 1.1 || this.wiperPhase > 0.02) sweepSpeed = 0.92;
    } else if (this.wiperBonusSweeps > 0 || this.wiperPhase > 0.02) {
      sweepSpeed = 1.25;
    }

    if (sweepSpeed > 0.0) {
      const prev = this.wiperPhase;
      this.wiperPhase += dt * sweepSpeed;
      if (this.wiperPhase >= 1.0) {
        this.wiperPhase = 0.0;
        if (this.wiperBonusSweeps > 0) this.wiperBonusSweeps--;
      }
      void prev;
    } else {
      this.wiperPhase = 0.0;
    }

    // Smooth sinusoidal back-and-forth blade angle [0.05 .. 2.45 rad]
    const sweep01 = sin(this.wiperPhase * PI);
    this.wiperAngle = 0.05 + sweep01 * 2.38;

    // Clear splash droplets as wiper blade sweeps across their angle
    for (let i = 0; i < MAX_SPLASH; i++) {
      if (!this.splashActive[i]) continue;
      if (this.wiperPhase > 0.01) {
        // Left & right wiper pivots at (-0.24, -0.30) and (+0.24, -0.30)
        const angL = atan2(this.splashY[i] + 0.30, this.splashX[i] + 0.24);
        const angR = atan2(this.splashY[i] + 0.30, this.splashX[i] - 0.24);
        if (abs(angL - this.wiperAngle) < 0.22 || abs(angR - this.wiperAngle) < 0.22) {
          this.splashAlpha[i] -= dt * 8.0;
        }
      }
      this.splashAlpha[i] -= dt * 0.06;
      if (this.splashAlpha[i] <= 0.02) this.splashActive[i] = 0;
    }
  }

  _updateLookAroundAndRig(dt, config, swayCfg) {
    // Idle Look-Around State Machine (15-40s interval; defers during nighttime time-cut vignettes)
    if (config.enable_look_around === false) {
      this.lookTargetYaw = 0.0;
      this.lookTargetPitch = 0.0;
      this.lookState = 0;
    } else if (this.lookState === 1) {
      this.lookHoldTimer -= dt;
      if (this.lookHoldTimer <= 0) {
        this.lookState = 0;
        this.lookTargetYaw = 0.0;
        this.lookTargetPitch = 0.0;
        this.lookCooldown = rr(15.0, 40.0);
      }
    } else if (this.nightJumpPending === 0) {
      this.lookCooldown -= dt;
      if (this.lookCooldown <= 0) {
        this.lookState = 1;
        const r = rnd();
        if (r < 0.34) {
          // Glance at top-center rearview mirror
          this.lookTargetYaw = -0.17;
          this.lookTargetPitch = 0.14;
          this.lookHoldTimer = rr(1.5, 2.3);
        } else if (r < 0.62) {
          // Check driver-side wing mirror
          this.lookTargetYaw = 0.26;
          this.lookTargetPitch = -0.05;
          this.lookHoldTimer = rr(1.4, 2.2);
        } else {
          // Scenic side-window vista glance (prefer ocean side on Coast!)
          const coastRight = this._isCoastActive() > 0.4;
          const sideSign = coastRight ? -1 : rnd() < 0.5 ? 1 : -1;
          this.lookTargetYaw = sideSign * rr(0.24, 0.34);
          this.lookTargetPitch = rr(0.02, 0.07);
          this.lookHoldTimer = rr(2.2, 3.6);
        }
      }
    }

    this.lookYaw = mix(this.lookYaw, this.lookTargetYaw, min(1.0, dt * 2.4));
    this.lookPitch = mix(this.lookPitch, this.lookTargetPitch, min(1.0, dt * 2.4));

    // Evaluate road tangent, curvature & hill slope at Jeep position
    const s0 = this.camS;
    this._evalSpineRebased(s0, this.spineTmp);
    const x0 = this.spineTmp[0], y0 = this.spineTmp[1], z0 = this.spineTmp[2];
    const tx0 = this.spineTmp[3], tz0 = this.spineTmp[4];
    const rx0 = -tz0, rz0 = tx0;

    this._evalSpineRebased(s0 + 8.0, this.spineTmp2);
    const tx1 = this.spineTmp2[3], tz1 = this.spineTmp2[4];
    const y1 = this.spineTmp2[1];

    const roadYaw = atan2(-tx0, -tz0);
    const nextYaw = atan2(-tx1, -tz1);
    let dYaw = nextYaw - roadYaw;
    if (dYaw > PI) dYaw -= TAU;
    if (dYaw < -PI) dYaw += TAU;

    const hillPitch = atan2(y1 - y0, 8.0);
    const laneVel = (this.driverTargetU - this.driverLaneU) * (this.passingState === 2 || this.passingState === 4 ? 0.6 : 0.0);
    const targetSteer = clamp(dYaw * 6.8 - (laneVel + (this.swerveTarget - this.swerveOffset) * 1.6) * 0.42, -1.15, 1.15);
    this.steerWheelAngle = mix(this.steerWheelAngle, targetSteer, min(1.0, dt * 6.5));

    // Layered Simplex/Value FBM noise for continuous asphalt vibration & soft Jeep suspension sway
    const vib = (fbm2(this.time * 3.8, 1.3, 2) - 0.5) * 0.016 * swayCfg;
    const swayY = (fbm2(this.time * 0.85, 7.1, 2) - 0.5) * 0.042 * swayCfg;
    const buffetRoll = sin(this.time * 19.0) * this.windBuffet * 0.032 * swayCfg;
    const curveRoll = clamp(-dYaw * 0.65 + laneVel * 0.025, -0.06, 0.06) * swayCfg;
    const brakeNoseDive = -this.brakeFactor * 0.045;

    this.suspHeave = vib + swayY;
    this.suspRoll = mix(this.suspRoll, curveRoll + buffetRoll, min(1.0, dt * 5.0));
    this.suspPitch = mix(this.suspPitch, hillPitch + brakeNoseDive, min(1.0, dt * 4.5));

    // Driver world eye position (left-seat offset -0.24m from Jeep centerline)
    const jeepCenterU = this.driverLaneU + this.swerveOffset;
    const driverU = jeepCenterU - 0.24;
    this.camPos[0] = x0 + rx0 * driverU;
    this.camPos[1] = y0 + 1.56 + this.suspHeave;
    this.camPos[2] = z0 + rz0 * driverU;

    // Jeep headlight source in world space (front bumper ahead of hood)
    this.jeepLightPos[0] = x0 + rx0 * jeepCenterU + tx0 * 2.2;
    this.jeepLightPos[1] = y0 + 0.92 + this.suspHeave;
    this.jeepLightPos[2] = z0 + rz0 * jeepCenterU + tz0 * 2.2;
    const lpPitch = hillPitch - 0.035;
    this.jeepLightDir[0] = tx0 * cos(lpPitch);
    this.jeepLightDir[1] = sin(lpPitch);
    this.jeepLightDir[2] = tz0 * cos(lpPitch);

    // World Camera Orientation = Jeep Orientation + Driver Head LookYaw/LookPitch
    const totalYaw = roadYaw + this.lookYaw;
    const totalPitch = this.suspPitch + this.lookPitch;
    const cp = cos(totalPitch), sp = sin(totalPitch);
    const cy = cos(totalYaw), sy = sin(totalYaw);

    // Forward vector (yaw=0 -> (0, 0, -1); +yaw turns left toward -X)
    const fx = -sy * cp;
    const fy = sp;
    const fz = -cy * cp;
    this.camFwd[0] = fx;
    this.camFwd[1] = fy;
    this.camFwd[2] = fz;

    // Orthonormal camera basis with suspension roll: right x fwd = +Y
    const cr = cos(this.suspRoll), sr = sin(this.suspRoll);
    const rx = cy, ry = 0, rz = -sy;
    const ux = ry * fz - rz * fy;
    const uy = rz * fx - rx * fz;
    const uz = rx * fy - ry * fx;
    const rrx = rx * cr + ux * sr;
    const rry = ry * cr + uy * sr;
    const rrz = rz * cr + uz * sr;
    const rux = ux * cr - rx * sr;
    const ruy = uy * cr - ry * sr;
    const ruz = uz * cr - rz * sr;

    this.camRight[0] = rrx;
    this.camRight[1] = rry;
    this.camRight[2] = rrz;
    this.camUp[0] = rux;
    this.camUp[1] = ruy;
    this.camUp[2] = ruz;

    mat4LookAt(
      this.matView,
      this.camPos[0], this.camPos[1], this.camPos[2],
      this.camPos[0] + fx, this.camPos[1] + fy, this.camPos[2] + fz,
      rux, ruy, ruz
    );

    // Cockpit Rig Camera: driver eye at (0,0,0), rotates ONLY by head lookYaw/lookPitch + subtle vib!
    const hcy = cos(this.lookYaw), hsy = sin(this.lookYaw);
    const hcp = cos(this.lookPitch), hsp = sin(this.lookPitch);
    const hfx = -hsy * hcp;
    const hfy = hsp;
    const hfz = -hcy * hcp;
    mat4LookAt(
      this.matCockpitView,
      0, vib * 0.35, 0,
      hfx, hfy + vib * 0.35, hfz,
      0, 1, 0
    );
  }

  _updateMirrorDots() {
    this.mirrorDots.fill(0);
    let slot = 0;
    if (this.policeStage === 1 && this.policeS < this.camS + 8.0) {
      const dist = max(4.0, this.camS - this.policeS);
      const uNorm = clamp(0.5 + (this.policeU - this.driverLaneU) * 0.08, 0.12, 0.88);
      const vNorm = clamp(0.44 - 2.2 / dist, 0.12, 0.43);
      this.mirrorDots[0] = uNorm;
      this.mirrorDots[1] = vNorm;
      this.mirrorDots[2] = 1.0;
      this.mirrorDots[3] = 2.0;
      slot = 1;
    }
    for (let i = 0; i < MAX_TRAFFIC && slot < 6; i++) {
      if (!this.vehActive[i]) continue;
      const ds = this.vehS[i] - this.camS;
      if (ds < -3.0 && ds > -85.0) {
        const dist = -ds;
        const uNorm = clamp(0.5 + (this.vehLaneU[i] - this.driverLaneU) * 0.07, 0.1, 0.9);
        const vNorm = clamp(0.45 - 2.0 / dist, 0.1, 0.44);
        const o = slot * 4;
        this.mirrorDots[o] = uNorm;
        this.mirrorDots[o + 1] = vNorm;
        this.mirrorDots[o + 2] = clamp(1.2 - dist / 90.0, 0.25, 1.0);
        this.mirrorDots[o + 3] = this.vehDir[i] > 0 ? 0.0 : 1.0;
        slot++;
      }
    }
  }

  /* ----------------------- Single-Pass WebGL 2 Render ---------------------- */

  _drawInstancedMesh(meshId, count) {
    if (count <= 0) return;
    const gl = this.gl;
    const entry = this.atlas.entries[meshId];
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instVbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.instScratch.subarray(0, count * 12));
    gl.drawElementsInstanced(gl.TRIANGLES, entry.indexCount, gl.UNSIGNED_INT, entry.byteOffset, count);
  }

  render(width, height, dt, config, hass) {
    const gl = this.gl;
    const aspect = width / Math.max(1, height);
    // Adaptive vertical FOV keeps full Jeep A-pillars & wing mirror framed on narrow cards too
    const baseFovY = (54.0 * PI) / 180.0;
    const fovY = aspect < 1.38 ? Math.min((72.0 * PI) / 180.0, baseFovY * (1.38 / Math.max(aspect, 0.78))) : baseFovY;
    this.tanHalfFov[1] = Math.tan(fovY * 0.5);
    this.tanHalfFov[0] = this.tanHalfFov[1] * aspect;

    this._stepSimulation(dt, config, hass);

    mat4Perspective(this.matProj, fovY, aspect, 0.12, 370.0);
    mat4Mul(this.matVP, this.matProj, this.matView);
    mat4Mul(this.matCockpitVP, this.matProj, this.matCockpitView);

    gl.viewport(0, 0, width, height);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);

    // 1. Sky Dome Pass (fullscreen triangle, depth disabled)
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.useProgram(this.progSky.prog);
    const uSky = this.progSky.u;
    gl.uniform3fv(uSky.uCamFwd, this.camFwd);
    gl.uniform3fv(uSky.uCamRight, this.camRight);
    gl.uniform3fv(uSky.uCamUp, this.camUp);
    gl.uniform2fv(uSky.uTanHalfFov, this.tanHalfFov);
    gl.uniform3fv(uSky.uSkyTop, this.skyTop);
    gl.uniform3fv(uSky.uSkyMid, this.skyMid);
    gl.uniform3fv(uSky.uFogCol, this.fogCol);
    gl.uniform3fv(uSky.uSunDir, this.sunDir);
    gl.uniform3fv(uSky.uSunCol, this.sunCol);
    this.skyParams[0] = this.time;
    this.skyParams[1] = this.cloudCover;
    this.skyParams[2] = this.nightFactor;
    this.skyParams[3] = this.lightningFlash;
    gl.uniform4fv(uSky.uSkyParams, this.skyParams);
    gl.bindVertexArray(this.vaoSky);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // 2. Chunked Road, Bridge Water & Terrain Pass
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.disable(gl.CULL_FACE);

    this.envParams[0] = this.fogDensity;
    this.envParams[1] = this.wetness;
    this.envParams[2] = this.time;
    this.envParams[3] = this.nightFactor;

    if (this.planeActive && this.nightFactor < 0.65) {
      this._worldPointAt(this.planeS, this.planeX, 0.0, this.planeShadow);
      this.planeShadow[3] = 15.0;
    } else {
      this.planeShadow[3] = 0.0;
    }

    gl.useProgram(this.progRoad.prog);
    const uRoad = this.progRoad.u;
    gl.uniformMatrix4fv(uRoad.uViewProj, false, this.matVP);
    gl.uniform3fv(uRoad.uCamPos, this.camPos);
    gl.uniform3fv(uRoad.uSunDir, this.sunDir);
    gl.uniform3fv(uRoad.uSunCol, this.sunCol);
    gl.uniform3fv(uRoad.uAmbCol, this.ambCol);
    gl.uniform3fv(uRoad.uFogCol, this.fogCol);
    gl.uniform4fv(uRoad.uEnvParams, this.envParams);
    gl.uniform3fv(uRoad.uJeepLightPos, this.jeepLightPos);
    gl.uniform3fv(uRoad.uJeepLightDir, this.jeepLightDir);
    gl.uniform1f(uRoad.uHeadlightStrength, this.headlightStrength);
    gl.uniform4fv(uRoad.uPlaneShadow, this.planeShadow);
    gl.bindVertexArray(this.vaoRoad);
    gl.drawElements(gl.TRIANGLES, this.roadIndexCount, gl.UNSIGNED_INT, 0);

    // 3. Hardware-Instanced Roadside Props, Bridges, Traffic & Hero Actors
    gl.useProgram(this.progInst.prog);
    const uInst = this.progInst.u;
    gl.uniformMatrix4fv(uInst.uViewProj, false, this.matVP);
    gl.uniformMatrix4fv(uInst.uCockpitVP, false, this.matCockpitVP);
    gl.uniform1f(uInst.uTime, this.time);
    gl.uniform3fv(uInst.uCamPos, this.camPos);
    gl.uniform3fv(uInst.uSunDir, this.sunDir);
    gl.uniform3fv(uInst.uSunCol, this.sunCol);
    gl.uniform3fv(uInst.uAmbCol, this.ambCol);
    gl.uniform3fv(uInst.uFogCol, this.fogCol);
    gl.uniform4fv(uInst.uEnvParams, this.envParams);
    gl.uniform3fv(uInst.uJeepColor, this.jeepColorRgb);
    gl.uniform3fv(uInst.uJeepLightPos, this.jeepLightPos);
    gl.uniform3fv(uInst.uJeepLightDir, this.jeepLightDir);
    gl.uniform1f(uInst.uHeadlightStrength, this.headlightStrength);

    this.cockpitState[0] = this.blinkerDir;
    this.cockpitState[1] = this.blinkerPhase < 0.52 ? 1.0 : 0.0;
    this.cockpitState[2] = this.policeRedGlow;
    this.cockpitState[3] = this.policeBlueGlow;
    gl.uniform4fv(uInst.uCockpitState, this.cockpitState);
    gl.uniform4fv(uInst.uDashReadout, this.dashReadout);

    gl.bindVertexArray(this.vaoInst);

    // Bucket active props by mesh ID with zero heap allocations
    this.meshBucketHead.fill(-1);
    for (let i = 0; i < MAX_TOTAL_PROPS; i++) {
      if (!this.propActive[i]) continue;
      const ds = this.propS[i] - this.camS;
      if (ds < -26.0 || ds > 325.0) continue;
      const m = this.propMesh[i];
      this.propNextInBucket[i] = this.meshBucketHead[m];
      this.meshBucketHead[m] = i;
    }

    const posTmp = this.skyParams; // reuse 4-float scratch
    const buf = this.instScratch;

    for (let m = 0; m <= MESH.BRIDGE_TRUSS; m++) {
      let idx = this.meshBucketHead[m];
      if (idx < 0) continue;
      let count = 0;
      while (idx >= 0 && count < MAX_INST_BATCH) {
        this._worldPointAt(this.propS[idx], this.propU[idx], this.propYOff[idx], posTmp);
        const o = count * 12;
        buf[o] = posTmp[0];
        buf[o + 1] = posTmp[1];
        buf[o + 2] = posTmp[2];
        buf[o + 3] = this.propScale[idx];
        buf[o + 4] = this.propYaw[idx];
        buf[o + 5] = this.propScaleY[idx];
        buf[o + 6] = this.propSeed[idx];
        buf[o + 7] = 0.0;
        buf[o + 8] = this.propTint[idx * 3];
        buf[o + 9] = this.propTint[idx * 3 + 1];
        buf[o + 10] = this.propTint[idx * 3 + 2];
        buf[o + 11] = 0.0;
        count++;
        idx = this.propNextInBucket[idx];
      }
      this._drawInstancedMesh(m, count);
    }

    // Batch Traffic Vehicles by Vehicle Archetype
    for (let vm = MESH.SEDAN; vm <= MESH.SEMI_TRUCK; vm++) {
      let count = 0;
      for (let i = 0; i < MAX_TRAFFIC; i++) {
        if (!this.vehActive[i] || this.vehMesh[i] !== vm) continue;
        const yaw = this._worldPointAt(this.vehS[i], this.vehLaneU[i], 0.05, posTmp);
        const o = count * 12;
        buf[o] = posTmp[0];
        buf[o + 1] = posTmp[1];
        buf[o + 2] = posTmp[2];
        buf[o + 3] = 1.0;
        buf[o + 4] = this.vehDir[i] > 0 ? yaw : yaw + PI;
        buf[o + 5] = 1.0;
        buf[o + 6] = (i * 0.17) % 1.0;
        buf[o + 7] = this.vehDir[i] < 0 ? 0.65 : 0.2;
        buf[o + 8] = this.vehTint[i * 3];
        buf[o + 9] = this.vehTint[i * 3 + 1];
        buf[o + 10] = this.vehTint[i * 3 + 2];
        buf[o + 11] = 0.0;
        count++;
      }
      // Include Stage 3 pulled-over civilian sedan on the right shoulder!
      if (vm === MESH.SEDAN && this.policeStage === 3) {
        const yaw = this._worldPointAt(this.pulledOverS, this.pulledOverU, 0.0, posTmp);
        const o = count * 12;
        buf[o] = posTmp[0];
        buf[o + 1] = posTmp[1];
        buf[o + 2] = posTmp[2];
        buf[o + 3] = 1.0;
        buf[o + 4] = yaw;
        buf[o + 5] = 1.0;
        buf[o + 6] = 0.42;
        buf[o + 7] = 0.8;
        buf[o + 8] = 0.78;
        buf[o + 9] = 0.22;
        buf[o + 10] = 0.18;
        buf[o + 11] = 0.0;
        count++;
      }
      this._drawInstancedMesh(vm, count);
    }

    // Hero Actors: Police Cruiser (Stage 1 Chase or Stage 3 Traffic Stop)
    if (this.policeStage === 1 || this.policeStage === 3) {
      const yaw = this._worldPointAt(this.policeS, this.policeU, 0.02, posTmp);
      buf[0] = posTmp[0];
      buf[1] = posTmp[1];
      buf[2] = posTmp[2];
      buf[3] = 1.0;
      buf[4] = yaw + (this.policeStage === 3 ? 0.14 : 0.0);
      buf[5] = 1.0;
      buf[6] = 0.5;
      buf[7] = 1.0; // Activates flashing red/blue lightbar pods!
      buf[8] = 1.0;
      buf[9] = 1.0;
      buf[10] = 1.0;
      buf[11] = 0.0;
      this._drawInstancedMesh(MESH.POLICE_CRUISER, 1);
    }

    // Hero Actor: Low-Flying Aircraft
    if (this.planeActive) {
      const roadYaw = this._worldPointAt(this.planeS, this.planeX, 0.0, posTmp);
      buf[0] = posTmp[0];
      buf[1] = posTmp[1] + this.planeY;
      buf[2] = posTmp[2];
      buf[3] = 1.15;
      buf[4] = roadYaw + this.planeYaw;
      buf[5] = 1.15;
      buf[6] = 0.2;
      buf[7] = 1.0;
      buf[8] = 1.0;
      buf[9] = 1.0;
      buf[10] = 1.0;
      buf[11] = 0.0;
      this._drawInstancedMesh(MESH.AIRLINER, 1);
    }

    // Hero Actor: Bounding Wildlife Crossing
    if (this.wildActive) {
      const bounce = abs(sin(this.time * 9.5)) * 0.42;
      const yaw = this._worldPointAt(this.wildS, this.wildU, 0.02 + bounce, posTmp);
      buf[0] = posTmp[0];
      buf[1] = posTmp[1];
      buf[2] = posTmp[2];
      buf[3] = 1.05;
      buf[4] = yaw + (this.wildDir > 0 ? -PI * 0.5 : PI * 0.5);
      buf[5] = 1.05;
      buf[6] = 0.3;
      buf[7] = 0.0;
      buf[8] = 1.0;
      buf[9] = 1.0;
      buf[10] = 1.0;
      buf[11] = 0.0;
      this._drawInstancedMesh(MESH.WILDLIFE, 1);
    }

    // 4. World Transparent & Additive FX Pass (Blob Shadows, Puddles/Potholes, Rain, Light Flares)
    gl.useProgram(this.progFx.prog);
    const uFx = this.progFx.u;
    gl.uniformMatrix4fv(uFx.uViewProj, false, this.matVP);
    gl.uniformMatrix4fv(uFx.uCockpitVP, false, this.matCockpitVP);
    gl.uniform3fv(uFx.uCamRight, this.camRight);
    gl.uniform3fv(uFx.uCamUp, this.camUp);
    gl.uniform3fv(uFx.uCamPos, this.camPos);
    gl.uniform3fv(uFx.uFogCol, this.fogCol);
    gl.uniform3fv(uFx.uSkyMid, this.skyMid);
    gl.uniform1f(uFx.uFogDensity, this.fogDensity);

    gl.enable(gl.BLEND);
    gl.depthMask(false);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    // 4a. Ground Decals: Soft Vehicle Blob Shadows + Potholes + Puddles
    let groundFxCount = 0;
    for (let i = 0; i < MAX_TRAFFIC && groundFxCount < MAX_INST_BATCH; i++) {
      if (!this.vehActive[i]) continue;
      const yaw = this._worldPointAt(this.vehS[i], this.vehLaneU[i], 0.04, posTmp);
      const isSemi = this.vehMesh[i] === MESH.SEMI_TRUCK;
      const o = groundFxCount * 12;
      buf[o] = posTmp[0];
      buf[o + 1] = posTmp[1];
      buf[o + 2] = posTmp[2];
      buf[o + 3] = isSemi ? 3.2 : 2.5;
      buf[o + 4] = yaw;
      buf[o + 5] = isSemi ? 15.6 : 5.6;
      buf[o + 6] = 0.58;
      buf[o + 7] = 0.0; // fxType 0: blob shadow
      buf[o + 8] = 0;
      buf[o + 9] = 0;
      buf[o + 10] = 0;
      buf[o + 11] = 0.0;
      groundFxCount++;
    }
    for (let i = 0; i < MAX_HAZARDS && groundFxCount < MAX_INST_BATCH; i++) {
      if (!this.hazActive[i]) continue;
      const yaw = this._worldPointAt(this.hazS[i], this.hazU[i], 0.055, posTmp);
      const rad = this.hazRadius[i];
      const o = groundFxCount * 12;
      buf[o] = posTmp[0];
      buf[o + 1] = posTmp[1];
      buf[o + 2] = posTmp[2];
      buf[o + 3] = rad * 1.9;
      buf[o + 4] = yaw;
      buf[o + 5] = rad * 2.5;
      buf[o + 6] = this.hazType[i] === 2 ? 0.78 : 0.92;
      buf[o + 7] = this.hazType[i]; // 1: pothole, 2: puddle
      buf[o + 8] = 1;
      buf[o + 9] = 1;
      buf[o + 10] = 1;
      buf[o + 11] = 0.0;
      groundFxCount++;
    }
    this._drawInstancedMesh(MESH.GROUND_QUAD, groundFxCount);

    // 4b. Instanced 3D Diagonal Rain Streaks around camera (abyssal-garden fract-box technique)
    if (this.rainAmount > 0.04) {
      const rainTarget = Math.min(
        MAX_RAIN,
        Math.floor(MAX_RAIN * this.rainAmount * (config.detail_level === "low" ? 0.5 : 1.0))
      );
      let rCount = 0;
      const boxW = 24.0, boxH = 12.0, boxD = 28.0;
      const fallY = this.time * (13.0 + 7.0 * this.stormAmount);
      const windX = this.time * (2.2 + 2.4 * this.stormAmount);
      for (let i = 0; i < rainTarget; i++) {
        const s0 = this.rainSeeds[i * 4];
        const s1 = this.rainSeeds[i * 4 + 1];
        const s2 = this.rainSeeds[i * 4 + 2];
        const rx = (((s0 * boxW + windX) % boxW) + boxW) % boxW - boxW * 0.5;
        const ry = boxH * 0.65 - ((((s1 * boxH + fallY) % boxH) + boxH) % boxH);
        const rz = -1.6 - ((((s2 * boxD - this.camS * 0.85) % boxD) + boxD) % boxD);

        const o = rCount * 12;
        buf[o] = this.camPos[0] + this.camRight[0] * rx + this.camFwd[0] * -rz;
        buf[o + 1] = this.camPos[1] + ry;
        buf[o + 2] = this.camPos[2] + this.camRight[2] * rx + this.camFwd[2] * -rz;
        buf[o + 3] = 0.022;
        buf[o + 4] = -0.18; // Diagonal slant
        buf[o + 5] = 0.52 + 0.35 * this.stormAmount;
        buf[o + 6] = (0.22 + 0.26 * this.rainAmount);
        buf[o + 7] = 3.0; // fxType 3: rain streak
        buf[o + 8] = 0.76;
        buf[o + 9] = 0.84;
        buf[o + 10] = 0.94;
        buf[o + 11] = 1.0; // billboard-world
        rCount++;
      }
      this._drawInstancedMesh(MESH.BILLBOARD_QUAD, rCount);
    }

    // 4c. Additive Light Flares & Volumetric Cones (Headlights, Taillights, Police Strobes, Lighthouse)
    gl.blendFunc(gl.ONE, gl.ONE);
    let flareCount = 0;
    const flareVis = sat(this.headlightStrength + 0.25);

    for (let i = 0; i < MAX_TRAFFIC && flareCount < MAX_INST_BATCH - 8; i++) {
      if (!this.vehActive[i]) continue;
      const ds = this.vehS[i] - this.camS;
      if (ds < -10.0 || ds > 240.0) continue;
      const isOncoming = this.vehDir[i] < 0;
      const halfL = this.vehMesh[i] === MESH.SEMI_TRUCK ? 6.6 : 2.35;
      const endS = this.vehS[i] - halfL; // Facing camera (+Z)
      this._worldPointAt(endS, this.vehLaneU[i], 0.72, posTmp);

      for (const side of [-0.66, 0.66]) {
        const o = flareCount * 12;
        buf[o] = posTmp[0] + this.camRight[0] * side;
        buf[o + 1] = posTmp[1];
        buf[o + 2] = posTmp[2] + this.camRight[2] * side;
        buf[o + 3] = isOncoming ? 0.95 : 0.78;
        buf[o + 4] = 0.0;
        buf[o + 5] = isOncoming ? 0.95 : 0.78;
        buf[o + 6] = isOncoming ? 0.35 + 0.85 * this.headlightStrength : 0.42 + 0.65 * flareVis;
        buf[o + 7] = 5.0; // fxType 5: additive flare
        buf[o + 8] = isOncoming ? 1.0 : 1.0;
        buf[o + 9] = isOncoming ? 0.94 : 0.12;
        buf[o + 10] = isOncoming ? 0.78 : 0.10;
        buf[o + 11] = 1.0;
        flareCount++;
      }
    }

    // Police Cruiser Red/Blue Strobe Flares
    if ((this.policeStage === 1 || this.policeStage === 3) && flareCount < MAX_INST_BATCH - 2) {
      this._worldPointAt(this.policeS, this.policeU, 1.66, posTmp);
      const redActive = sin(this.time * 22.0) > 0;
      const o = flareCount * 12;
      buf[o] = posTmp[0];
      buf[o + 1] = posTmp[1];
      buf[o + 2] = posTmp[2];
      buf[o + 3] = 3.2;
      buf[o + 4] = 0.0;
      buf[o + 5] = 2.2;
      buf[o + 6] = 1.15;
      buf[o + 7] = 5.0;
      buf[o + 8] = redActive ? 1.0 : 0.14;
      buf[o + 9] = redActive ? 0.12 : 0.44;
      buf[o + 10] = redActive ? 0.16 : 1.0;
      buf[o + 11] = 1.0;
      flareCount++;
    }

    // Aircraft night strobe flare
    if (this.planeActive && this.nightFactor > 0.25 && flareCount < MAX_INST_BATCH - 2) {
      this._worldPointAt(this.planeS, this.planeX, 0.0, posTmp);
      const blink = sin(this.time * 14.0) > 0.65 ? 1.4 : 0.35;
      const o = flareCount * 12;
      buf[o] = posTmp[0];
      buf[o + 1] = posTmp[1] + this.planeY;
      buf[o + 2] = posTmp[2];
      buf[o + 3] = 3.6;
      buf[o + 4] = 0.0;
      buf[o + 5] = 3.6;
      buf[o + 6] = blink;
      buf[o + 7] = 5.0;
      buf[o + 8] = 1.0;
      buf[o + 9] = 0.85;
      buf[o + 10] = 0.8;
      buf[o + 11] = 1.0;
      flareCount++;
    }
    this._drawInstancedMesh(MESH.BILLBOARD_QUAD, flareCount);

    // Volumetric Light Cones: Jeep Dual Headlights (Cockpit Rig Space) + Lighthouse Beam
    let coneCount = 0;
    if (this.headlightStrength > 0.05) {
      for (const hx of [-0.28, 0.76]) {
        const o = coneCount * 12;
        buf[o] = hx;
        buf[o + 1] = -0.46;
        buf[o + 2] = -2.42;
        buf[o + 3] = 2.6;
        buf[o + 4] = 0.0;
        buf[o + 5] = 26.0;
        buf[o + 6] = this.headlightStrength * (0.14 + this.fogDensity * 8.5);
        buf[o + 7] = 6.0;
        buf[o + 8] = 1.0;
        buf[o + 9] = 0.93;
        buf[o + 10] = 0.76;
        buf[o + 11] = 2.0; // cockpit-rig
        coneCount++;
      }
    }
    if (
      this.lighthouseSlot >= 0 &&
      this.propActive[this.lighthouseSlot] &&
      this.nightFactor > 0.2
    ) {
      const ls = this.propS[this.lighthouseSlot];
      if (ls - this.camS > -20 && ls - this.camS < 280) {
        this._worldPointAt(ls, this.propU[this.lighthouseSlot], this.propYOff[this.lighthouseSlot] + 13.2, posTmp);
        const o = coneCount * 12;
        buf[o] = posTmp[0];
        buf[o + 1] = posTmp[1];
        buf[o + 2] = posTmp[2];
        buf[o + 3] = 5.5;
        buf[o + 4] = this.time * 0.85;
        buf[o + 5] = 48.0;
        buf[o + 6] = this.nightFactor * 0.26;
        buf[o + 7] = 6.0;
        buf[o + 8] = 1.0;
        buf[o + 9] = 0.94;
        buf[o + 10] = 0.72;
        buf[o + 11] = 0.0;
        coneCount++;
      }
    }
    this._drawInstancedMesh(MESH.LIGHT_CONE, coneCount);

    // 5. Jeep POV Foreground Cockpit Pass (clear depth so cockpit never clips into road/traffic!)
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);

    // 5a. Windshield Splash Droplets (behind wipers/pillars, in front of world)
    let dropCount = 0;
    for (let i = 0; i < MAX_SPLASH; i++) {
      if (!this.splashActive[i]) continue;
      const o = dropCount * 12;
      buf[o] = this.splashX[i];
      buf[o + 1] = this.splashY[i];
      buf[o + 2] = -0.905;
      buf[o + 3] = this.splashSize[i];
      buf[o + 4] = 0.0;
      buf[o + 5] = 1.0;
      buf[o + 6] = this.splashAlpha[i];
      buf[o + 7] = 4.0; // fxType 4: windshield droplet
      buf[o + 8] = 1.0;
      buf[o + 9] = 1.0;
      buf[o + 10] = 1.0;
      buf[o + 11] = 2.0; // cockpit-rig
      dropCount++;
    }
    if (dropCount > 0) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      this._drawInstancedMesh(MESH.BILLBOARD_QUAD, dropCount);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }

    // 5b. Solid Jeep Hood, Cabin Frame, Rotating Steering Wheel & Dual Wipers
    gl.useProgram(this.progInst.prog);
    gl.bindVertexArray(this.vaoInst);

    // Hood
    buf.fill(0, 0, 12);
    buf[3] = 1.0;
    buf[5] = 1.0;
    buf[8] = 1.0; buf[9] = 1.0; buf[10] = 1.0; buf[11] = 1.0;
    this._drawInstancedMesh(MESH.JEEP_HOOD, 1);

    // Cabin / Dash / Pillars / Mirror Housings
    this._drawInstancedMesh(MESH.JEEP_CABIN, 1);

    // Rotating 3-Spoke Steering Wheel at (0.0, -0.348, -0.595)
    buf[0] = 0.0;
    buf[1] = -0.348;
    buf[2] = -0.595;
    buf[3] = 1.0;
    buf[4] = 0.0;
    buf[5] = 1.0;
    buf[6] = 0.0;
    buf[7] = this.steerWheelAngle;
    buf[8] = 1.0; buf[9] = 1.0; buf[10] = 1.0; buf[11] = 2.0; // rigMode 2 = steering wheel
    this._drawInstancedMesh(MESH.JEEP_WHEEL, 1);

    // Dual Animated Windshield Wipers at (-0.23, -0.306, -0.975) & (+0.23, -0.306, -0.975)
    for (let w = 0; w < 2; w++) {
      const o = w * 12;
      buf[o] = w === 0 ? -0.23 : 0.23;
      buf[o + 1] = -0.306;
      buf[o + 2] = -0.975;
      buf[o + 3] = 1.0;
      buf[o + 4] = 0.0;
      buf[o + 5] = 1.0;
      buf[o + 6] = 0.0;
      buf[o + 7] = this.wiperAngle;
      buf[o + 8] = 1.0;
      buf[o + 9] = 1.0;
      buf[o + 10] = 1.0;
      buf[o + 11] = 3.0; // rigMode 3 = wiper
    }
    this._drawInstancedMesh(MESH.JEEP_WIPER, 2);

    // 5c. Lightweight Shader Mirror Illusion (Top-Center Rearview + Left Wing Mirror)
    gl.useProgram(this.progMirror.prog);
    const uMir = this.progMirror.u;
    gl.uniformMatrix4fv(uMir.uCockpitVP, false, this.matCockpitVP);
    gl.uniform3fv(uMir.uSkyTop, this.skyTop);
    gl.uniform3fv(uMir.uSkyMid, this.skyMid);
    gl.uniform3fv(uMir.uFogCol, this.fogCol);
    this.mirrorState[0] = this.camS;
    this.mirrorState[1] = 1.0 - this.nightFactor * 0.72;
    this.mirrorState[2] = this.policeRedGlow;
    this.mirrorState[3] = this.policeBlueGlow;
    gl.uniform4fv(uMir.uMirrorState, this.mirrorState);
    gl.uniform4fv(uMir.uMirrorDots, this.mirrorDots);

    gl.bindVertexArray(this.vaoMirror);
    const mRear = this.atlas.entries[MESH.MIRROR_REAR];
    const mSide = this.atlas.entries[MESH.MIRROR_SIDE];
    gl.drawElements(gl.TRIANGLES, mRear.indexCount, gl.UNSIGNED_INT, mRear.byteOffset);
    gl.drawElements(gl.TRIANGLES, mSide.indexCount, gl.UNSIGNED_INT, mSide.byteOffset);

    // 5d. Drowsy Nighttime Eyelid Blink Curtain (0 draw calls & 0 vertices when blinkClosure === 0)
    if (this.blinkClosure > 0.004) {
      gl.useProgram(this.progFx.prog);
      gl.bindVertexArray(this.vaoInst);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      buf[0] = 0.0;
      buf[1] = 0.0;
      buf[2] = 0.0;
      buf[3] = 1.0;
      buf[4] = 0.0;
      buf[5] = 1.0;
      buf[6] = sat(this.blinkClosure);
      buf[7] = 7.0; // fxType 7: feathered curved upper/lower eyelids
      buf[8] = 0.0;
      buf[9] = 0.0;
      buf[10] = 0.0;
      buf[11] = 3.0; // eye-locked full-screen NDC quad
      this._drawInstancedMesh(MESH.BILLBOARD_QUAD, 1);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
    }

    gl.bindVertexArray(null);
  }

  dispose() {
    const gl = this.gl;
    if (!gl) return;
    gl.deleteBuffer(this.atlas.vbo);
    gl.deleteBuffer(this.atlas.ibo);
    gl.deleteBuffer(this.roadVbo);
    gl.deleteBuffer(this.roadIbo);
    gl.deleteBuffer(this.instVbo);
    gl.deleteVertexArray(this.vaoSky);
    gl.deleteVertexArray(this.vaoRoad);
    gl.deleteVertexArray(this.vaoInst);
    gl.deleteVertexArray(this.vaoMirror);
    gl.deleteProgram(this.progSky.prog);
    gl.deleteProgram(this.progRoad.prog);
    gl.deleteProgram(this.progInst.prog);
    gl.deleteProgram(this.progMirror.prog);
    gl.deleteProgram(this.progFx.prog);
  }
}

/* -------------------------------------------------------------------------- */
/* Main Standalone Custom Card (`<endless-roadtrip>`)                         */
/* -------------------------------------------------------------------------- */

class EndlessRoadtripCard extends HTMLElement {
  static generateCardId() {
    return generateUniqueCardId();
  }

  static getConfigElement() {
    return document.createElement(EDITOR_TAG);
  }

  static getStubConfig() {
    return {
      ...deepClone(DEFAULT_CONFIG),
      card_id: EndlessRoadtripCard.generateCardId(),
    };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = deepClone(DEFAULT_CONFIG);
    this._baseConfig = deepClone(DEFAULT_CONFIG);
    this._rawIncomingConfig = {};
    this._hass = null;
    this._isPanel = false;
    this._pickerPreviewMode = false;
    this._drawerOpen = false;
    this._domBuilt = false;
    this._rafId = null;
    this._resizeObserver = null;
    this._userDataDebounceTimer = null;
    this._pendingUserDataCardId = null;
    this._pendingUserDataEnvelope = undefined;
    this._hydratedUserCardId = null;
    this._localMutationSeq = 0;
    this._postLayoutTimer = null;
    this._boundWindowResize = () => this._handleViewportEnvironmentChange();

    this._gl = null;
    this._engine = null;
    this._fallback2dCtx = null;
    this._webglLost = false;
    this._lastSimTime = 0;
    this._lastDrawTime = 0;
    this._forceImmediateRedraw = true;
    this._lastBiomeMode = "auto";
    this._lastDetailLevel = "medium";

    // Cast-safe canonical asset URL helper (`hass.hassUrl` -> `import.meta.url`)
    this._resolveAssetUrl = (relPath) => resolveAssetUrl(relPath, this._hass);
  }

  set isPanel(value) {
    const next = Boolean(value);
    if (this._isPanel !== next) {
      this._isPanel = next;
      if (this.isConnected && !this._pickerPreviewMode) {
        this._applyConfigToView();
      }
    }
  }

  get isPanel() {
    return this._isPanel;
  }

  setConfig(config) {
    if (!config || typeof config !== "object") {
      throw new Error(`${CARD_TITLE}: Invalid configuration provided.`);
    }

    const clonedIncoming = deepClone(config);
    const resolvedCardId =
      clonedIncoming.card_id || this._baseConfig?.card_id || this._config?.card_id || "default";

    this._rawIncomingConfig = clonedIncoming;
    this._baseConfig = {
      ...deepClone(DEFAULT_CONFIG),
      ...clonedIncoming,
      type: `custom:${CARD_TAG}`,
      card_id: resolvedCardId,
    };

    if (this._hydratedUserCardId && this._hydratedUserCardId !== resolvedCardId) {
      this._hydratedUserCardId = null;
    }

    const skipOverrides = this.isConnected && this._isInsideEditDialog();
    const localEnvelope = skipOverrides ? null : readLocalConfigOverride(resolvedCardId);
    const { config: effectiveConfig, prunedEnvelope, wasPruned } = resolveEffectiveConfig(
      this._baseConfig,
      clonedIncoming,
      localEnvelope,
      skipOverrides
    );

    if (!skipOverrides && wasPruned) {
      if (prunedEnvelope) {
        writeLocalConfigOverride(resolvedCardId, prunedEnvelope);
      } else {
        clearLocalConfigOverride(resolvedCardId);
      }
      void writeUserConfigOverride(this._hass, resolvedCardId, prunedEnvelope);
    }

    this._config = effectiveConfig;

    if (!this._domBuilt) {
      this._buildShadowDOM();
    }

    // Defer WebGL 2 context & simulation pool setup until connected so detached
    // setConfig() calls and <hui-card-picker> tiles trigger zero background load.
    if (this.isConnected) {
      this._pickerPreviewMode = this._isInsideCardPicker();
      this.dataset.pickerPreview = String(this._pickerPreviewMode);
      if (this._pickerPreviewMode) {
        this._applyPickerPreviewMode();
      } else {
        this._initRendererIfNeeded();
        this._applyConfigToView();
        if (!skipOverrides) {
          void this._hydrateUserConfigOverride();
        }
      }
    }

    const liveEditor = this.shadowRoot.querySelector('[data-role="live-editor"]');
    if (liveEditor && typeof liveEditor.setConfig === "function") {
      liveEditor.setConfig(this._config);
    }
  }

  set hass(hass) {
    this._hass = hass;
    const liveEditor = this.shadowRoot?.querySelector('[data-role="live-editor"]');
    if (liveEditor) {
      liveEditor.hass = hass;
    }
    if (!this.isConnected || this._pickerPreviewMode) {
      return;
    }
    if (!this._isInsideEditDialog()) {
      void this._hydrateUserConfigOverride();
    }
    if (this._domBuilt && String(this._isFullHeightActive()) !== this.dataset.fullscreen) {
      this._handleViewportEnvironmentChange();
    }
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return Math.max(3, Math.round(this._getCardHeight() / 75));
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
      rows: 6,
      min_rows: 3,
    };
  }

  connectedCallback() {
    if (!this._domBuilt) {
      this._buildShadowDOM();
    }

    this._pickerPreviewMode = this._isInsideCardPicker();
    this.dataset.pickerPreview = String(this._pickerPreviewMode);

    if (this._pickerPreviewMode) {
      this._applyPickerPreviewMode();
      return;
    }

    const inEditDialog = this._isInsideEditDialog();
    if (inEditDialog) {
      this._config = deepClone(this._baseConfig);
    }

    this._setupResizeObserver();
    this._initRendererIfNeeded();
    this._applyConfigToView();
    this._startAnimationLoop();

    if (!inEditDialog) {
      void this._hydrateUserConfigOverride();
    }

    if (typeof window !== "undefined") {
      window.addEventListener("resize", this._boundWindowResize, { passive: true });
      window.requestAnimationFrame(() => {
        this._handleViewportEnvironmentChange();
      });
      this._postLayoutTimer = setTimeout(() => {
        this._postLayoutTimer = null;
        this._handleViewportEnvironmentChange();
      }, 150);
    }
  }

  disconnectedCallback() {
    this._stopAnimationLoop();
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", this._boundWindowResize);
    }
    if (this._postLayoutTimer) {
      clearTimeout(this._postLayoutTimer);
      this._postLayoutTimer = null;
    }
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (this._userDataDebounceTimer) {
      clearTimeout(this._userDataDebounceTimer);
      this._userDataDebounceTimer = null;
      if (this._pendingUserDataCardId !== null && this._pendingUserDataEnvelope !== undefined) {
        const flushCardId = this._pendingUserDataCardId;
        const flushEnvelope = this._pendingUserDataEnvelope;
        this._pendingUserDataCardId = null;
        this._pendingUserDataEnvelope = undefined;
        void writeUserConfigOverride(this._hass, flushCardId, flushEnvelope);
      }
    }
  }

  /* -------------- Card Picker, Panel & Google Cast Helpers ----------------- */

  _getCardHeight() {
    const raw = Number(this._config.card_height ?? DEFAULT_CONFIG.card_height);
    if (!Number.isFinite(raw)) return DEFAULT_CONFIG.card_height;
    return Math.min(860, Math.max(220, raw));
  }

  _isInsideCardPicker() {
    let node = this;
    while (node) {
      const tag = node.tagName ? node.tagName.toUpperCase() : "";
      if (tag === "HUI-CARD-PICKER" || tag.endsWith("-CARD-PICKER")) {
        return true;
      }
      const root = typeof node.getRootNode === "function" ? node.getRootNode() : null;
      if (node.parentElement) {
        node = node.parentElement;
      } else if (root && root !== document && root.host) {
        node = root.host;
      } else {
        node = null;
      }
    }
    return false;
  }

  _isInsideEditDialog() {
    let node = this;
    while (node) {
      const tag = node.tagName ? node.tagName.toUpperCase() : "";
      if (tag === "HUI-DIALOG-EDIT-CARD" || tag === "HA-DIALOG" || tag === "HUI-CARD-PREVIEW") {
        return true;
      }
      const root = typeof node.getRootNode === "function" ? node.getRootNode() : null;
      if (node.parentElement) {
        node = node.parentElement;
      } else if (root && root !== document && root.host) {
        node = root.host;
      } else {
        node = null;
      }
    }
    return false;
  }

  _isFullHeightActive() {
    if (this._pickerPreviewMode || this._isInsideEditDialog()) {
      return false;
    }

    const mode = this._config.height_mode || "auto";
    if (mode === "fullscreen") return true;
    if (mode === "fixed") return false;

    if (this._isPanel || this.hasAttribute("ispanel")) {
      return true;
    }

    let node = this;
    while (node) {
      if (node !== this && node.isPanel === true) {
        return true;
      }
      const tag = node.tagName ? node.tagName.toUpperCase() : "";
      if (tag === "HUI-PANEL-VIEW" || tag === "HC-LOVELACE" || tag === "HC-MAIN") {
        return true;
      }
      const root = typeof node.getRootNode === "function" ? node.getRootNode() : null;
      if (node.parentElement) {
        node = node.parentElement;
      } else if (root && root !== document && root.host) {
        node = root.host;
      } else {
        node = null;
      }
    }

    if (typeof document !== "undefined" && document.querySelector?.("hc-main, hc-lovelace")) {
      return true;
    }

    const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
    if (ua.includes("CrKey") || ua.includes("Fuchsia")) {
      return true;
    }

    return false;
  }

  _applyFullscreenHeight(viewport) {
    const fullHeight = this._isFullHeightActive();
    this.dataset.fullscreen = String(fullHeight);
    if (!viewport) return;

    if (!fullHeight) {
      viewport.style.height = `${this._getCardHeight()}px`;
      return;
    }

    viewport.style.height = "";

    if (this.isConnected && typeof window !== "undefined" && window.innerHeight > 0) {
      const hostRect = this.getBoundingClientRect();
      const pageTop = hostRect.top + (window.scrollY || 0);
      if (hostRect.width > 0 && pageTop >= 0 && pageTop <= 160) {
        const exactH = Math.max(220, Math.floor(window.innerHeight - pageTop));
        viewport.style.height = `${exactH}px`;
      }
    }
  }

  _applyPickerPreviewMode() {
    if (!this._domBuilt) return;
    this._stopAnimationLoop();
    this.dataset.fullscreen = "false";
    const viewport = this.shadowRoot.querySelector('[data-role="viewport"]');
    if (viewport) {
      viewport.style.height = "180px";
    }
    const pickerTitle = this.shadowRoot.querySelector('[data-role="picker-title"]');
    if (pickerTitle) {
      pickerTitle.textContent = this._config.title || CARD_TITLE;
    }
    const pickerHood = this.shadowRoot.querySelector('[data-role="picker-hood"]');
    if (pickerHood) {
      pickerHood.setAttribute("fill", this._config.jeep_color || DEFAULT_CONFIG.jeep_color);
    }
  }

  _handleViewportEnvironmentChange() {
    if (!this._domBuilt || this._pickerPreviewMode) return;
    const viewport = this.shadowRoot?.querySelector('[data-role="viewport"]');
    this._applyFullscreenHeight(viewport);
    if (typeof this._resizeCanvasNow === "function") {
      this._resizeCanvasNow();
    }
  }

  /* ------------------------------ DOM & Events ----------------------------- */

  _buildShadowDOM() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          --rt-primary: var(--primary-color, #03a9f4);
          --rt-bg: var(--ha-card-background, var(--card-background-color, #ffffff));
          --rt-surface: var(--secondary-background-color, #f5f5f5);
          --rt-text: var(--primary-text-color, #212121);
          --rt-muted: var(--secondary-text-color, #727272);
          --rt-border: var(--ha-card-border-color, var(--divider-color, rgba(0, 0, 0, 0.12)));
          font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, Roboto, Noto, system-ui, -apple-system, sans-serif));
        }
        :host([data-fullscreen="true"]) {
          display: block;
          width: 100%;
          height: 100%;
        }
        ha-card {
          position: relative;
          overflow: hidden;
          min-height: 220px;
          border-radius: var(--ha-card-border-radius, 12px);
          background: var(--rt-bg);
          color: var(--rt-text);
          user-select: none;
        }
        :host([data-fullscreen="true"]) ha-card {
          width: 100%;
          height: 100%;
          border-radius: 0;
          border: none;
          box-shadow: none;
        }
        :host([data-picker-preview="true"]) ha-card {
          min-height: 180px;
        }
        .viewport {
          position: relative;
          width: 100%;
          height: 440px;
          overflow: hidden;
        }
        :host([data-fullscreen="true"]) .viewport {
          width: 100%;
          height: calc(100vh - var(--header-height, 0px));
          height: calc(100dvh - var(--header-height, 0px));
          min-height: 100%;
        }
        :host([data-picker-preview="true"]) .viewport {
          height: 180px !important;
          min-height: 180px;
        }
        canvas {
          display: block;
          width: 100%;
          height: 100%;
        }
        :host([data-picker-preview="true"]) canvas,
        :host([data-picker-preview="true"]) .title-overlay,
        :host([data-picker-preview="true"]) .settings-gear-btn {
          display: none !important;
        }
        .picker-preview {
          display: none;
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, #172554 0%, #3b5998 42%, #ea580c 84%, #fbbf24 100%);
          pointer-events: none;
        }
        :host([data-picker-preview="true"]) .picker-preview {
          display: flex;
        }
        .picker-preview svg {
          width: 100%;
          height: 100%;
          display: block;
        }
        .picker-badge {
          position: absolute;
          left: 14px;
          bottom: 12px;
          padding: 4px 10px;
          border-radius: 999px;
          background: var(--rt-surface);
          background: color-mix(in srgb, var(--rt-bg) 86%, transparent);
          backdrop-filter: blur(8px);
          border: 1px solid var(--rt-border);
          color: var(--rt-text);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.01em;
        }
        .title-overlay {
          position: absolute;
          left: 16px;
          top: 14px;
          z-index: 3;
          pointer-events: none;
          padding: 5px 11px;
          border-radius: 999px;
          background: var(--rt-bg);
          background: color-mix(in srgb, var(--rt-bg) 82%, transparent);
          backdrop-filter: blur(8px);
          border: 1px solid var(--rt-border);
          transition: opacity 0.2s ease;
        }
        .title-overlay[data-hidden="true"] {
          opacity: 0;
        }
        .title-text {
          font-size: 13px;
          font-weight: 600;
          color: var(--ha-card-header-color, var(--rt-text));
          letter-spacing: 0.02em;
        }
        .settings-gear-btn {
          position: absolute;
          top: 12px;
          right: 12px;
          z-index: 5;
          width: 34px;
          height: 34px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid var(--rt-border);
          border-radius: 50%;
          background: var(--rt-bg);
          background: color-mix(in srgb, var(--rt-bg) 82%, transparent);
          backdrop-filter: blur(8px);
          color: var(--rt-muted);
          cursor: pointer;
          opacity: 0.52;
          transition: opacity 0.2s ease, transform 0.2s ease, background-color 0.2s ease, color 0.2s ease;
        }
        ha-card:hover .settings-gear-btn,
        .settings-gear-btn:focus-visible,
        .settings-gear-btn[data-active="true"] {
          opacity: 1;
          color: var(--rt-text);
          background: var(--rt-surface);
        }
        .settings-gear-btn:hover {
          transform: rotate(24deg);
        }
        .settings-gear-btn svg {
          width: 18px;
          height: 18px;
          fill: currentColor;
        }
        .drawer-backdrop {
          position: absolute;
          inset: 0;
          z-index: 10;
          background: rgba(0, 0, 0, 0.44);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.2s ease;
        }
        .drawer-backdrop[data-open="true"] {
          opacity: 1;
          pointer-events: auto;
        }
        .settings-drawer {
          position: absolute;
          top: 0;
          right: 0;
          bottom: 0;
          z-index: 11;
          width: min(330px, 88%);
          max-height: 100%;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          background: var(--rt-bg);
          color: var(--rt-text);
          border-left: 1px solid var(--rt-border);
          box-shadow: none;
          pointer-events: none;
          visibility: hidden;
          transform: translateX(102%);
          transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), visibility 0s linear 0.22s;
          user-select: auto;
        }
        .settings-drawer[data-open="true"] {
          transform: translateX(0);
          box-shadow: -8px 0 28px rgba(0, 0, 0, 0.2);
          pointer-events: auto;
          visibility: visible;
          transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), visibility 0s linear 0s;
        }
        .drawer-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 11px 14px;
          border-bottom: 1px solid var(--rt-border);
        }
        .drawer-title {
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.02em;
          color: var(--rt-text);
        }
        .drawer-close-btn {
          appearance: none;
          border: 1px solid var(--rt-border);
          background: transparent;
          color: var(--rt-muted);
          font-size: 18px;
          line-height: 1;
          padding: 4px 8px;
          border-radius: 6px;
          cursor: pointer;
        }
        .drawer-close-btn:hover {
          color: var(--rt-text);
          background: var(--rt-surface);
        }
        .drawer-body {
          flex: 1;
          overflow-y: auto;
          padding: 12px 14px 16px;
        }
      </style>
      <ha-card>
        <div class="viewport" data-role="viewport">
          <canvas data-role="canvas"></canvas>

          <div class="picker-preview" data-role="picker-preview" aria-hidden="true">
            <svg viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice">
              <defs>
                <linearGradient id="rt-sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#172554"/>
                  <stop offset="52%" stop-color="#3b6998"/>
                  <stop offset="86%" stop-color="#ea580c"/>
                  <stop offset="100%" stop-color="#fde047"/>
                </linearGradient>
              </defs>
              <rect width="400" height="92" fill="url(#rt-sky)"/>
              <circle cx="200" cy="84" r="24" fill="#fde047" opacity="0.32"/>
              <circle cx="200" cy="84" r="13" fill="#fef08a" opacity="0.92"/>
              <polygon points="0,92 64,62 128,84 186,68 242,86 312,58 400,82 400,92" fill="#1e293b" opacity="0.82"/>
              <rect y="92" width="400" height="88" fill="#14261c"/>
              <polygon points="24,92 36,68 48,92" fill="#0f1f17"/>
              <polygon points="56,92 66,73 76,92" fill="#0f1f17"/>
              <polygon points="326,92 338,66 350,92" fill="#0f1f17"/>
              <polygon points="356,92 367,72 378,92" fill="#0f1f17"/>
              <polygon points="191,92 209,92 346,180 54,180" fill="#1f2937"/>
              <line x1="193" y1="92" x2="68" y2="180" stroke="#e2e8f0" stroke-width="1.6" opacity="0.72"/>
              <line x1="207" y1="92" x2="332" y2="180" stroke="#e2e8f0" stroke-width="1.6" opacity="0.72"/>
              <line x1="200" y1="94" x2="200" y2="148" stroke="#facc15" stroke-width="2" stroke-dasharray="7 6" opacity="0.92"/>
              <rect x="214" y="109" width="18" height="10" rx="2" fill="#334155"/>
              <circle cx="217" cy="115" r="1.8" fill="#ef4444"/>
              <circle cx="229" cy="115" r="1.8" fill="#ef4444"/>
              <polygon data-role="picker-hood" points="86,154 128,136 272,136 314,154 326,180 74,180" fill="#4e5b31"/>
              <polygon points="132,138 268,138 286,149 114,149" fill="#ffffff" opacity="0.09"/>
              <path d="M 0 156 Q 200 144 400 156 L 400 180 L 0 180 Z" fill="#0b1120"/>
              <path d="M 102 180 A 44 44 0 0 1 182 180" fill="none" stroke="#1e293b" stroke-width="7"/>
              <rect x="174" y="10" width="52" height="13" rx="4" fill="#0f172a" stroke="#334155" stroke-width="1.2"/>
            </svg>
            <div class="picker-badge" data-role="picker-title">${CARD_TITLE}</div>
          </div>

          <div class="title-overlay" data-role="title-overlay" data-hidden="true">
            <div class="title-text" data-role="title-text"></div>
          </div>
        </div>

        <button
          type="button"
          class="settings-gear-btn"
          data-role="settings-gear"
          aria-label="Card Settings"
          title="Card Settings"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87a.48.48 0 0 0 .12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.49.49 0 0 0-.12-.61l-2.03-1.58ZM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2Z"/>
          </svg>
        </button>

        <div class="drawer-backdrop" data-role="drawer-backdrop"></div>
        <aside
          class="settings-drawer"
          data-role="settings-drawer"
          data-open="false"
          aria-label="Card Settings Drawer"
        >
          <div class="drawer-header">
            <span class="drawer-title">Roadtrip Settings</span>
            <button
              type="button"
              class="drawer-close-btn"
              data-role="settings-close"
              aria-label="Close Settings"
            >
              &times;
            </button>
          </div>
          <div class="drawer-body" data-role="drawer-body"></div>
        </aside>
      </ha-card>
    `;

    const gearBtn = this.shadowRoot.querySelector('[data-role="settings-gear"]');
    const closeBtn = this.shadowRoot.querySelector('[data-role="settings-close"]');
    const backdrop = this.shadowRoot.querySelector('[data-role="drawer-backdrop"]');
    const canvas = this.shadowRoot.querySelector('[data-role="canvas"]');

    gearBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      this._toggleDrawer(!this._drawerOpen);
    });

    closeBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      this._toggleDrawer(false);
    });

    backdrop.addEventListener("click", (ev) => {
      ev.stopPropagation();
      this._toggleDrawer(false);
    });

    this.shadowRoot.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && this._drawerOpen) {
        ev.stopPropagation();
        this._toggleDrawer(false);
      }
    });

    canvas.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
      this._webglLost = true;
    });
    canvas.addEventListener("webglcontextrestored", () => {
      this._webglLost = false;
      this._engine = null;
      this._gl = null;
      if (this.isConnected && !this._pickerPreviewMode) {
        this._initRendererIfNeeded();
        this._forceImmediateRedraw = true;
      }
    });

    this._domBuilt = true;
  }

  _toggleDrawer(open) {
    this._drawerOpen = Boolean(open);
    const drawer = this.shadowRoot.querySelector('[data-role="settings-drawer"]');
    const backdrop = this.shadowRoot.querySelector('[data-role="drawer-backdrop"]');
    const gearBtn = this.shadowRoot.querySelector('[data-role="settings-gear"]');
    const drawerBody = this.shadowRoot.querySelector('[data-role="drawer-body"]');

    if (this._drawerOpen) {
      let liveEditor = drawerBody.querySelector('[data-role="live-editor"]');
      if (!liveEditor) {
        liveEditor = document.createElement(EDITOR_TAG);
        liveEditor.dataset.role = "live-editor";
        liveEditor.hass = this._hass;
        liveEditor.addEventListener("config-changed", (ev) => {
          this._handleLiveEditorConfigChanged(ev);
        });
        drawerBody.appendChild(liveEditor);
      }
      liveEditor.setConfig(this._config);
    }

    drawer.dataset.open = String(this._drawerOpen);
    backdrop.dataset.open = String(this._drawerOpen);
    gearBtn.dataset.active = String(this._drawerOpen);
  }

  /* ----------- Card-Owned Persistence (Live Settings Gear Drawer) ---------- */

  _handleLiveEditorConfigChanged(event) {
    event.stopPropagation();
    const updated = event.detail?.config;
    if (!updated || typeof updated !== "object") return;

    this._localMutationSeq += 1;
    const cardId =
      this._baseConfig?.card_id || this._config?.card_id || updated.card_id || "default";

    this._config = {
      ...deepClone(DEFAULT_CONFIG),
      ...deepClone(updated),
      type: `custom:${CARD_TAG}`,
      card_id: cardId,
    };
    this._applyConfigToView();

    const envelope = buildOverrideEnvelope(this._baseConfig, this._config);
    if (envelope) {
      writeLocalConfigOverride(cardId, envelope);
    } else {
      clearLocalConfigOverride(cardId);
    }

    this._pendingUserDataCardId = cardId;
    this._pendingUserDataEnvelope = envelope;
    if (this._userDataDebounceTimer) {
      clearTimeout(this._userDataDebounceTimer);
    }
    this._userDataDebounceTimer = setTimeout(() => {
      this._userDataDebounceTimer = null;
      const syncCardId = this._pendingUserDataCardId ?? cardId;
      const syncEnvelope =
        this._pendingUserDataEnvelope !== undefined ? this._pendingUserDataEnvelope : envelope;
      this._pendingUserDataCardId = null;
      this._pendingUserDataEnvelope = undefined;
      void writeUserConfigOverride(this._hass, syncCardId, syncEnvelope);
    }, USER_DATA_DEBOUNCE_MS);
  }

  async _hydrateUserConfigOverride() {
    if (
      !this.isConnected ||
      this._pickerPreviewMode ||
      this._isInsideEditDialog() ||
      !this._hass ||
      typeof this._hass.callWS !== "function"
    ) {
      return;
    }

    const cardId = this._baseConfig?.card_id || this._config?.card_id || "default";
    if (this._hydratedUserCardId === cardId) {
      return;
    }
    this._hydratedUserCardId = cardId;
    const seqAtStart = this._localMutationSeq;

    const remoteEnvelope = await readUserConfigOverride(this._hass, cardId);
    if (
      !remoteEnvelope ||
      !this.isConnected ||
      this._pickerPreviewMode ||
      this._isInsideEditDialog() ||
      seqAtStart !== this._localMutationSeq ||
      (this._baseConfig?.card_id || this._config?.card_id || "default") !== cardId
    ) {
      return;
    }

    const localEnvelope = readLocalConfigOverride(cardId);
    const localTs = localEnvelope?.updated_at || 0;
    const remoteTs = remoteEnvelope.updated_at || 0;
    if (localEnvelope && localTs > remoteTs) {
      return;
    }

    const { config: nextConfig, prunedEnvelope } = resolveEffectiveConfig(
      this._baseConfig,
      this._rawIncomingConfig,
      remoteEnvelope,
      false
    );

    if (prunedEnvelope) {
      writeLocalConfigOverride(cardId, prunedEnvelope);
    } else {
      clearLocalConfigOverride(cardId);
    }

    this._config = nextConfig;
    this._applyConfigToView();

    const liveEditor = this.shadowRoot?.querySelector('[data-role="live-editor"]');
    if (liveEditor && typeof liveEditor.setConfig === "function") {
      liveEditor.setConfig(this._config);
    }
  }

  /* ---------------------- WebGL 2 Lifecycle & 30 FPS Loop ------------------ */

  _initRendererIfNeeded() {
    if (this._engine || this._fallback2dCtx) return;
    const canvas = this.shadowRoot?.querySelector('[data-role="canvas"]');
    if (!canvas) return;

    let gl = null;
    try {
      gl = canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        depth: true,
        stencil: false,
        powerPreference: "low-power",
        preserveDrawingBuffer: false,
      });
    } catch (_) {
      gl = null;
    }

    if (gl) {
      try {
        this._gl = gl;
        this._engine = new RoadtripEngine(gl);
      } catch (err) {
        console.error(`[${CARD_TAG}] WebGL 2 shader initialization failed:`, err);
      }
      return;
    }

    this._fallback2dCtx = canvas.getContext("2d");
  }

  _applyConfigToView() {
    if (!this._domBuilt) return;
    if (this._pickerPreviewMode) {
      this._applyPickerPreviewMode();
      return;
    }

    const viewport = this.shadowRoot.querySelector('[data-role="viewport"]');
    this._applyFullscreenHeight(viewport);

    const titleOverlay = this.shadowRoot.querySelector('[data-role="title-overlay"]');
    const titleText = this.shadowRoot.querySelector('[data-role="title-text"]');

    if (titleText) {
      titleText.textContent = this._config.title || "";
    }
    if (titleOverlay) {
      titleOverlay.dataset.hidden = String(!this._config.show_header);
    }

    if (typeof this._resizeCanvasNow === "function") {
      this._resizeCanvasNow();
    }

    // Rebuild chunks and realign lanes immediately when user changes biome_mode or detail_level in editor
    if (this._engine) {
      const nextBiome = this._config.biome_mode || "auto";
      const nextDetail = this._config.detail_level || "medium";
      if (nextBiome !== this._lastBiomeMode || nextDetail !== this._lastDetailLevel) {
        this._engine.pinnedBiome = BIOME_KEYS.indexOf(nextBiome);
        this._engine.originSpineX = this._engine._spineXAt(this._engine.originS);
        this._engine._syncBiomeColorsAt(this._engine.camS, true);
        const detailScale =
          nextDetail === "low" ? 0.55 : nextDetail === "high" ? 1.35 : 1.0;
        this._engine._rebuildAllChunks(detailScale);
        this._engine._realignTrafficToOpenLanes();
        this._lastBiomeMode = nextBiome;
        this._lastDetailLevel = nextDetail;
      }
    }

    this._forceImmediateRedraw = true;
  }

  _setupResizeObserver() {
    const viewport = this.shadowRoot?.querySelector('[data-role="viewport"]');
    const canvas = this.shadowRoot?.querySelector('[data-role="canvas"]');
    if (!viewport || !canvas) return;

    const resize = () => {
      const rect = viewport.getBoundingClientRect();
      const dprCap = clamp(Number(this._config.dpr_cap ?? DEFAULT_CONFIG.dpr_cap), 1.0, 1.5);
      const rawDpr = (typeof window !== "undefined" ? window.devicePixelRatio : 1) || 1;
      const dpr = Math.min(rawDpr, dprCap);
      const fallbackH = this._isFullHeightActive()
        ? (typeof window !== "undefined" && window.innerHeight > 0 ? window.innerHeight : this._getCardHeight())
        : this._getCardHeight();
      const width = Math.max(2, Math.floor((rect.width || 320) * dpr));
      const height = Math.max(2, Math.floor((rect.height || fallbackH) * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        this._forceImmediateRedraw = true;
      }
    };

    this._resizeCanvasNow = resize;
    resize();
    if (typeof ResizeObserver === "function" && !this._resizeObserver) {
      this._resizeObserver = new ResizeObserver(resize);
      this._resizeObserver.observe(viewport);
    }
  }

  _startAnimationLoop() {
    if (this._rafId !== null) return;
    const now = performance.now();
    this._lastSimTime = now;
    this._lastDrawTime = now - FRAME_INTERVAL_MS;

    const tick = (ts) => {
      const elapsedDraw = ts - this._lastDrawTime;
      if (elapsedDraw >= FRAME_INTERVAL_MS - 0.5 || this._forceImmediateRedraw) {
        const dt = clamp((ts - this._lastSimTime) / 1000.0, 0.001, 0.08);
        this._lastSimTime = ts;
        this._lastDrawTime = ts - (elapsedDraw % FRAME_INTERVAL_MS);
        this._forceImmediateRedraw = false;
        this._renderFrame(dt);
      }
      this._rafId = window.requestAnimationFrame(tick);
    };

    this._rafId = window.requestAnimationFrame(tick);
  }

  _stopAnimationLoop() {
    if (this._rafId !== null) {
      window.cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  _renderFrame(dt) {
    if (this._webglLost) return;
    const canvas = this.shadowRoot?.querySelector('[data-role="canvas"]');
    if (!canvas) return;
    const w = canvas.width || 320;
    const h = canvas.height || 240;

    if (this._engine) {
      this._engine.render(w, h, dt, this._config, this._hass);
      return;
    }

    if (this._fallback2dCtx) {
      const ctx = this._fallback2dCtx;
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55);
      sky.addColorStop(0, "#1d4ed8");
      sky.addColorStop(1, "#f59e0b");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h * 0.55);
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(0, h * 0.55, w, h * 0.45);
      ctx.fillStyle = this._config.jeep_color || "#4e5b31";
      ctx.fillRect(w * 0.2, h * 0.72, w * 0.6, h * 0.28);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Custom Element & Home Assistant Card Picker Registration                   */
/* -------------------------------------------------------------------------- */

if (!customElements.get(EDITOR_TAG)) {
  customElements.define(EDITOR_TAG, EndlessRoadtripEditor);
}

if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, EndlessRoadtripCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === CARD_TAG)) {
  window.customCards.push({
    type: CARD_TAG,
    name: CARD_TITLE,
    description: CARD_DESCRIPTION,
    preview: true,
  });
}

if (typeof window !== "undefined") {
  window.__forgeHaLoggedCards = window.__forgeHaLoggedCards || new Set();
  if (!window.__forgeHaLoggedCards.has("endless-roadtrip")) {
    window.__forgeHaLoggedCards.add("endless-roadtrip");
    console.info(
      `%c ${"Endless Roadtrip"} %c v1.0.1 `,
      "background:#0ea5e9;color:#082f49;font-weight:700;padding:2px 6px;border-radius:4px 0 0 4px;",
      "background:#1e293b;color:#f8fafc;font-weight:600;padding:2px 6px;border-radius:0 4px 4px 0;"
    );
  }
}
