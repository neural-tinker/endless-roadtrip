# Endless Roadtrip

[![HACS Custom](https://img.shields.io/badge/HACS-Pending%20Approval%20(Custom%20Repo)-f59e0b.svg?style=flat-square)](https://www.hacs.xyz/)
[![Zero Helpers](https://img.shields.io/badge/Home%20Assistant-Zero%20Helpers-18BCF2.svg?style=flat-square)](https://www.home-assistant.io/)
[![Version](https://img.shields.io/badge/version-v1.0.1-10b981.svg?style=flat-square)](./CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

Continuous first-person WebGL 2 POV Jeep roadtrip ambient screensaver with zero helpers.

![Endless Roadtrip Feature Story](https://raw.githubusercontent.com/neural-tinker/endless-roadtrip/main/dist/endless-roadtrip-story.gif)

> **Full Live-Action Walkthrough Video:** Watch simulated clicks, live control adjustments, and interactive transitions in [`endless-roadtrip-story.mp4`](https://raw.githubusercontent.com/neural-tinker/endless-roadtrip/main/dist/endless-roadtrip-story.mp4).

---

## Highlights

- **100% Self-Contained (Zero Helpers):** Single-file ES module (`endless-roadtrip.js`) requiring zero `input_number`, `input_boolean`, `input_select`, or YAML helper packages.
- **Native Edit Mode + Live Settings Gear:** Configure from Home Assistant's standard visual card editor **or** tune live at 60fps directly from wall tablets and kiosk displays via the subtle top-right **Settings Gear** drawer.
- **Safe Persistence (`0` Dashboard Rewrites):** Saves shared card defaults via Home Assistant's native card editor (`config-changed`) and keeps Live Settings Gear overrides in card-owned state (`localStorage` + per-user `frontend/set_user_data`), leaving your Lovelace dashboard untouched.
- **Zero-Lag Card Picker, Sections Grid & Cast Ready:** Instant static preview inside `<hui-card-picker>`, native 12-column Sections grid sizing (`getGridOptions()`), and automatic edge-to-edge scaling in Panel views and Google Cast (`<hc-main>`).

---

## 5-Part Feature Story

### 1. Mountain Pine Forest — OD Olive Wrangler POV

Zero-helper WebGL 2 2022+ Jeep Wrangler JL cockpit (#4e5b31) with Rubicon power-dome hood, digital OLED speedometer, dual shader mirrors, and autonomous winding 2-lane traffic.

![Mountain Pine Forest — OD Olive Wrangler POV](https://raw.githubusercontent.com/neural-tinker/endless-roadtrip/main/dist/01-hero-overview.png)

### 2. Coastal Cliffs at Golden Hour

Firecracker Red Jeep (#b91c1c) cruising ocean cliffs and lighthouses under warm sunset grazing light with live-configured title overlay pill.

![Coastal Cliffs at Golden Hour](https://raw.githubusercontent.com/neural-tinker/endless-roadtrip/main/dist/02-coastal-golden-hour.png)

### 3. Big City Interstate Storm & HA Weather Sync

Hydro Blue Jeep (#0284c7) on a 6-lane divided city interstate synced live to Home Assistant weather.home (lightning-rainy) with animated dual wipers, rain streaks, and wet asphalt reflections.

![Big City Interstate Storm & HA Weather Sync](https://raw.githubusercontent.com/neural-tinker/endless-roadtrip/main/dist/03-city-storm-weather-sync.png)

### 4. Live Settings Gear Drawer & Factory Jeep Swatches

In-card visual settings drawer inheriting native Home Assistant theme tokens with 8 factory Jeep paint swatches, biome/time/weather selectors, and instant card-owned persistence.

![Live Settings Gear Drawer & Factory Jeep Swatches](https://raw.githubusercontent.com/neural-tinker/endless-roadtrip/main/dist/04-live-settings-drawer.png)

### 5. Full-Screen Panel & Google Cast Kiosk Mode

Automatic edge-to-edge full-viewport scaling in Home Assistant Panel views and Google Cast displays cruising through Dawn Tropics.

![Full-Screen Panel & Google Cast Kiosk Mode](https://raw.githubusercontent.com/neural-tinker/endless-roadtrip/main/dist/05-fullscreen-panel-cast.png)

---

## Installation

### Option 1: Manual Installation

1. Download `endless-roadtrip.js` from the [latest release](https://github.com/neural-tinker/endless-roadtrip/releases/latest) and copy it to `<config>/www/community/endless-roadtrip/endless-roadtrip.js`.
2. In Home Assistant, go to **Settings → Dashboards → ⋮ (top right) → Resources** and add:
   - **URL:** `/local/community/endless-roadtrip/endless-roadtrip.js?v=1.0.1`
   - **Resource type:** `JavaScript Module`

### Option 2: HACS / Home Assistant Marketplace — Custom Repository *(Pending Default Catalog Approval)*

> **Note:** Built-in catalog search in HACS / Home Assistant Marketplace is currently **pending [`hacs/default`](https://github.com/hacs/default) review**. Until merged into the default catalog, add this repository as a Custom Repository:

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=neural-tinker&repository=endless-roadtrip&category=plugin)

1. Open **HACS** (or **Settings → Marketplace** on Home Assistant `2026.11+`).
2. Open **⋮ (top right) → Custom repositories**, paste `https://github.com/neural-tinker/endless-roadtrip`, select type **Dashboard** (*Plugin*), and click **Add**.
3. Select **Endless Roadtrip**, click **Download**, and reload your browser. HACS registers `/local/community/endless-roadtrip/endless-roadtrip.js` automatically.

---

## Quick Start

Add **Endless Roadtrip** directly from the Home Assistant **Add Card** picker, or use minimal YAML:

```yaml
type: custom:endless-roadtrip
```

---

## Configuration Options

Every setting can be adjusted visually in **Edit Mode**, live via the corner **Settings Gear** drawer, or in YAML:

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `card_id` | `string` | Auto-generated | Unique card instance ID used to scope per-user `frontend/set_user_data` & `localStorage` live-drawer overrides. |
| `title` | `string` | `"Endless Roadtrip"` | Optional title pill text. |
| `show_header` | `boolean` | `false` | Show or hide the top-left title overlay pill. |
| `jeep_color` | `string` | `"#4e5b31"` | Jeep exterior/interior body-paint hex color (Army OD Olive default) with custom color picker and 8 factory Jeep paint swatches (`OD Olive`, `Firecracker Red`, `High Velocity Yellow`, `Hydro Blue`, `Mojito! Green`, `Gobi Tan`, `Bright White`, `Anvil / Black`). |
| `height_mode` | `string` | `"auto"` | `"auto"` (full-screen in Panel & Cast), `"fullscreen"`, or `"fixed"`. |
| `card_height` | `number` | `440` | Fixed card height (`220–860 px`) in standard Masonry/Sections views. |
| `dpr_cap` | `number` | `1.25` | Device pixel ratio cap (`1.0–1.5x`) to prevent GPU thermal throttling. |
| `detail_level` | `string` | `"medium"` | Roadside prop & rain instance density (`"low"`, `"medium"`, `"high"`). |
| `cruise_speed` | `number` | `1.0` | Base cruising speed multiplier (`0.5–2.0x`). |
| `biome_mode` | `string` | `"auto"` | `"auto"` (starts in a random locale across a shuffled 3–5 min 6-biome cycle) or pin `"forest"`, `"country"`, `"tropics"`, `"coast"`, `"urban"`, `"city"`. |
| `time_mode` | `string` | `"cycle"` | `"cycle"` (`~14.4m` day/golden-hour/dusk; `~40s` fast deep night starting around `20:00` via driver vignettes), `"ha_sun"`, or pin `"dawn"`, `"morning"`, `"midday"`, `"golden_hour"`, `"dusk"`, `"night"`. |
| `weather_mode` | `string` | `"auto"` | `"auto"` (2–5 min transitions), `"ha_weather"`, or pin `"clear"`, `"fog"`, `"light_rain"`, `"storm"`. |
| `weather_entity` | `string` | `""` | Optional `weather.*` entity ID used when `weather_mode: "ha_weather"`. |
| `traffic_density` | `number` | `1.0` | Pooled traffic vehicle density (`0.0–2.0x`). |
| `camera_sway` | `number` | `1.0` | Suspension noise, curve lean, and truck wind-buffet intensity (`0.0–2.0x`). |
| `enable_look_around` | `boolean` | `true` | Enable autonomous 15–40s mirror checks and scenic side-window glances. |
| `enable_hero_events` | `boolean` | `true` | Enable Hero Script Director (police chase/stop, low aircraft, wildlife, potholes, puddles). |

---

## License

Released under the [MIT License](./LICENSE).
