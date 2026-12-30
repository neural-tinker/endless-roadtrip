# Endless Roadtrip

[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg?style=flat-square)](https://www.hacs.xyz/)
[![Live Sandbox](https://img.shields.io/badge/Live%20Sandbox-GitHub%20Pages-0ea5e9.svg?style=flat-square)](https://neural-tinker.github.io/endless-roadtrip/)
[![Zero Helpers](https://img.shields.io/badge/Home%20Assistant-Zero%20Helpers-18BCF2.svg?style=flat-square)](https://www.home-assistant.io/)
[![Version](https://img.shields.io/badge/version-v1.0.2-10b981.svg?style=flat-square)](./CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

Self-contained, silent, zero-helper Home Assistant custom Lovelace card rendering a continuous first-person POV Jeep roadtrip in raw WebGL 2—complete with periodic dirty, messy 4x4 off-road excursions tailored to each landscape—built on the `forge-ha` standalone architecture for Google Nest Hub, wall tablets, Companion App, and ambient dashboards.

![Endless Roadtrip Preview](https://raw.githubusercontent.com/neural-tinker/endless-roadtrip/main/dist/endless-roadtrip-story.gif)

> **Try It Live in Your Browser (No Install Required):** Open the [**Interactive GitHub Pages Sandbox**](https://neural-tinker.github.io/endless-roadtrip/) to test **Endless Roadtrip**, its Visual Editor, Sections 12-column grid sizing, and Light/Dark themes right in your browser.

---

## Installation

### Option 1: HACS / Home Assistant Marketplace (Recommended)

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=neural-tinker&repository=endless-roadtrip&category=plugin)

1. Open **HACS** (or **Settings → Marketplace** on Home Assistant `2026.11+`).
2. Search for **Endless Roadtrip**, click **Download**, and reload your browser. HACS registers `/local/community/endless-roadtrip/endless-roadtrip.js` automatically.

### Option 2: Manual Installation

1. Download `endless-roadtrip.js` from the [latest release](https://github.com/neural-tinker/endless-roadtrip/releases/latest) and copy it to `<config>/www/community/endless-roadtrip/endless-roadtrip.js`.
2. In Home Assistant, go to **Settings → Dashboards → ⋮ (top right) → Resources** and add:
   - **URL:** `/local/community/endless-roadtrip/endless-roadtrip.js?v=1.0.2`
   - **Resource type:** `JavaScript Module`

---

## Features

- **100% Standalone & Zero Assets:** Pure math-generated procedural 3D geometry and GLSL ES 3.00 shaders—zero external textures, 3D models, audio APIs, third-party libraries, or `input_*` helpers.
- **Periodic Real-Time Off-Road Jeep Excursions (`~5 min` Default + On-Demand Trigger):** Approximately every 5 minutes of real wall-clock time (configurable `1–15 min`, or anytime via the subtle top-right `mdi:terrain` **Off-Road Now** button), the Jeep signals right off the highway through a trailhead gap onto a biome-specific 3D off-road course:
  - **Forest (`Muddy Forest Bog`):** Churned water-filled mud two-track, crawl-over sunken logs, deep bog puddles, dark mud roost clods, and thick mud windshield splatters.
  - **Country (`Rocky Foothill Climb`):** Elevated terraced foothill ridge climb, jagged drive-over rock slabs, deep 4x4 axle articulation, and red-ochre clay dust.
  - **Coast (`Beach Dunes & Sand`):** Sweeping golden coastal sand dunes beside foamy ocean surf, sun-bleached driftwood, tidal saltwater puddles, and golden sand roost plumes.
  - **Tropics (`Jungle Mud Washout`):** Undulating red-brown laterite mud gullies, monsoon puddles, volcanic ledges, and dense leaning palms/ferns.
  - **Urban (`Backlot Dirt Whoops`):** Rhythmic rally-style dirt whoops, tabletop berms, and gravel spray.
  - **Big City (`Riverbank Rubble Scramble`):** Chunky concrete-slab crawl steps and embankment rip-rap boulders.
  - **Persistent Hood/Fender Grime & Wiper Cleanup:** Mud, sand, and clay streak across the painted Jeep hood and Rubicon fender flares (and splash across the windshield for the dual wipers to scrub clean), staying visibly caked as you merge back onto the highway before gradually weathering off in the wind or rain.
- **2022+ Jeep Wrangler JL Cockpit, OLED Speedometer & `4X4` Telltale:** Sculpted Wrangler JL power-dome hood with Rubicon louvers, swept-back `55.6°` raked A-pillars with grab handles, bulky door-mounted side mirror, dual animated wipers, and rounded 3-spoke steering wheel framing an unobstructed GLSL 7-segment OLED cluster (`MPH`/`KMH` auto-unit speedometer, left/right turn-signal arrows, and an amber `4X4` badge during off-road excursions).
- **6 Seamless Biomes (Random Start), `~14.4m` Day / `~40s` Fast Night & Dynamic Weather:** Starts each load in a uniformly random biome and cross-fades across 2-, 3-, and 6-lane highways and steel truss bridges with Clear, Fog, Light Rain, and Storm weather (or live `sun.sun` / `weather.*` sync).
- **Autonomous Traffic AI & Hero Script Director:** Pooled sedans, hatchbacks, SUVs, pickups, and semi-trucks with pre-taper zipper merging, monotonic Adaptive Cruise Control, validated passing, and scripted Police Chase → Traffic Stop, Low-Flying Aircraft, Wildlife Crossings, Potholes, and Puddles.
- **MDI-First Chrome, Native `<ha-selector>`, Top Admin Lock & Companion App Haptics:** Built-in Home Assistant MDI icons, native `<ha-selector>` weather entity picker (`0` `<datalist>`), top-of-drawer **Admin Lock** (`admin_lock: true` default), 7-intent Companion App haptic feedback (`haptics: true`), zero-lag static Card Picker preview, `visibilitychange` background loop pausing, and card-owned Live Settings Gear persistence (`localStorage` + `frontend/set_user_data`, `0` `lovelace/config/save` calls).

---

## Configuration

Add **Endless Roadtrip** from the Home Assistant **Add Card** picker, tune settings visually in **Edit Mode** or the in-card **Settings Gear** drawer, or configure it in YAML.

### Minimal YAML

```yaml
type: custom:endless-roadtrip
```

### Full YAML Configuration

```yaml
type: custom:endless-roadtrip
# card_id: roadtrip_abc1234  # Optional; auto-generated per card instance when omitted
admin_lock: true
title: Endless Roadtrip
show_header: false
haptics: true
jeep_color: "#4e5b31"
height_mode: auto
card_height: 440
dpr_cap: 1.25
detail_level: medium
cruise_speed: 1
biome_mode: auto
time_mode: cycle
weather_mode: auto
weather_entity: ""
traffic_density: 1
camera_sway: 1
enable_look_around: true
enable_hero_events: true
enable_offroad: true
offroad_interval: 5
```

### YAML Options

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `card_id` | `string` | Auto-generated | Unique card instance ID used to scope per-user `frontend/set_user_data` & `localStorage` live-drawer overrides. |
| `admin_lock` | `boolean` | `true` | Visible only to Home Assistant Admins at the top of the Settings Drawer; when checked, hides card settings and the Settings Gear from non-admin users. |
| `title` | `string` | `"Endless Roadtrip"` | Optional title pill text. |
| `show_header` | `boolean` | `false` | Show or hide the top-left title overlay pill. |
| `haptics` | `boolean` | `true` | Enable native Home Assistant Companion App haptic feedback (`window` `haptic` events). |
| `jeep_color` | `string` | `"#4e5b31"` | Jeep exterior/interior body-paint hex color (Army OD Olive default) with custom color picker and 8 factory Jeep paint swatches (`OD Olive`, `Firecracker Red`, `High Velocity Yellow`, `Hydro Blue`, `Mojito! Green`, `Gobi Tan`, `Bright White`, `Anvil / Black`). |
| `height_mode` | `string` | `"auto"` | `"auto"` (full-screen in Panel & Cast), `"fullscreen"`, or `"fixed"`. |
| `card_height` | `number` | `440` | Fixed card height (`220`–`860` px, step `20`) in standard Masonry/Sections views. |
| `dpr_cap` | `number` | `1.25` | Device pixel ratio cap (`1`–`1.5` x, step `0.05`) to prevent GPU thermal throttling. |
| `detail_level` | `string` | `"medium"` | Roadside & off-road prop and rain instance density (`"low"`, `"medium"`, `"high"`). |
| `cruise_speed` | `number` | `1` | Base cruising speed multiplier (`0.5`–`2` x, step `0.1`). |
| `biome_mode` | `string` | `"auto"` | `"auto"` (starts in a random locale across a shuffled 3–5 min 6-biome cycle) or pin `"forest"`, `"country"`, `"tropics"`, `"coast"`, `"urban"`, `"city"`. |
| `time_mode` | `string` | `"cycle"` | `"cycle"` (`~14.4m` day/golden-hour/dusk; `~40s` fast deep night starting around `20:00` via driver vignettes), `"ha_sun"`, or pin `"dawn"`, `"morning"`, `"midday"`, `"golden_hour"`, `"dusk"`, `"night"`. |
| `weather_mode` | `string` | `"auto"` | `"auto"` (2–5 min transitions), `"ha_weather"`, or pin `"clear"`, `"fog"`, `"light_rain"`, `"storm"`. |
| `weather_entity` | `string` | `""` | Optional `weather.*` entity ID selected via native `<ha-selector>` when `weather_mode: "ha_weather"`. |
| `traffic_density` | `number` | `1` | Pooled traffic vehicle density (`0`–`2` x, step `0.1`). |
| `camera_sway` | `number` | `1` | Highway suspension noise, curve lean, truck wind-buffet, and 4x4 off-road axle articulation intensity (`0`–`2` x, step `0.1`). |
| `enable_look_around` | `boolean` | `true` | Enable autonomous 15–40s mirror checks and scenic side-window glances. |
| `enable_hero_events` | `boolean` | `true` | Enable Hero Script Director (police chase/stop, low aircraft, wildlife, potholes, puddles). |
| `enable_offroad` | `boolean` | `true` | Enable periodic real-time off-road Jeep trail excursions and the top-right `mdi:terrain` Off-Road trigger button. |
| `offroad_interval` | `number` | `5` | Approximate real wall-clock minutes (`1`–`15` min, step `1`) between autonomous off-road excursions. |

---

## License

Released under the [MIT License](./LICENSE).
