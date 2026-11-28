# Changelog

All notable changes to **Endless Roadtrip** (`endless-roadtrip`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-11-28

### Added
- Initial public HACS & Home Assistant Marketplace release of `endless-roadtrip` (`type: custom:endless-roadtrip`).
- 100% self-contained single-file ES module with zero external Home Assistant `input_*` helper dependencies.
- Shared visual configuration editor (`<endless-roadtrip-editor>`) available in both native Home Assistant Edit Mode and the in-card **Live Settings Gear** drawer.
- Dual-mode persistence via Home Assistant Lovelace Storage WebSocket save (`lovelace/config/save`) with automatic `localStorage` fallback for YAML and non-admin kiosk dashboards.
- Zero-lag static preview inside Home Assistant's **Add Card** picker (`<hui-card-picker>`), Home Assistant Sections grid sizing (`getGridOptions()`), and full-viewport Panel & Google Cast support.
