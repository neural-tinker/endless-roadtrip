# Changelog

All notable changes to **Endless Roadtrip** (`endless-roadtrip`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2026-11-28

### Changed
- Migrated Live Settings Gear drawer overrides to safe card-owned persistence (`localStorage` + per-user `frontend/set_user_data`) with `0` `lovelace/config/save` dashboard rewrites, while keeping shared card defaults on native Home Assistant `config-changed` in `<endless-roadtrip-editor>`.
- Aligned `<ha-card>` chrome, `.settings-drawer`, `<endless-roadtrip-editor>`, and `.picker-badge` with native Home Assistant theme CSS custom properties across light and dark modes.
- Refined `2022+` Jeep Wrangler JL cockpit geometry with curved upper windshield corner radii, body-colored inner windshield surround, bulky rounded-corner door-mounted JL side mirror on a twin-ribbed off-road arm, and centered `KMH`/`MPH` OLED speedometer (removing the fast-ticking digital clock).
- Added uniform random starting locale selection across all 6 biomes in `auto` mode and compressed `20:00–05:35` deep nights to `~40s` via driver look-around/blink vignettes starting around `20:00` in-sim time.

### Fixed
- Retained full passing speed throughout multi-lane overtakes until the return-lane merge completes, eliminating premature mid-pass deceleration.

## [1.0.0] - 2026-11-28

### Added
- Initial public HACS & Home Assistant Marketplace release of `endless-roadtrip` (`type: custom:endless-roadtrip`).
- 100% self-contained single-file ES module with zero external Home Assistant `input_*` helper dependencies.
- Shared visual configuration editor (`<endless-roadtrip-editor>`) available in both native Home Assistant Edit Mode and the in-card **Live Settings Gear** drawer.
- Dual-mode persistence via Home Assistant Lovelace Storage WebSocket save (`lovelace/config/save`) with automatic `localStorage` fallback for YAML and non-admin kiosk dashboards.
- Zero-lag static preview inside Home Assistant's **Add Card** picker (`<hui-card-picker>`), Home Assistant Sections grid sizing (`getGridOptions()`), and full-viewport Panel & Google Cast support.
