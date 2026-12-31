# ha-pottery-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-pottery-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-pottery-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-pottery-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-pottery-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-pottery-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-pottery-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-pottery-card)](https://github.com/juju35/ha-pottery-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-pottery-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-pottery-card/main/images/icon.svg" alt="Pottery Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-pottery-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

Lovelace card to track pottery pieces through drying, bisque and glaze firings with kiln shelf notes.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-pottery-card&category=plugin)

## Features

### Kiln & curve (`layout: kiln`)
- **Illustrated kiln header**: electric kiln with live glowing peephole and ceramic vase on a brick floor.
- **Actual vs schedule curve**: compare kiln temperature against the target firing curve through ramps, holds and cooling.

### Firing schedule (`layout: schedule`)
- Step-by-step ramp, hold and cooling segments with heating rate (`°C/h`), target temperature and completion status.

### Energy & history (`layout: energy`)
- Track energy consumption (`kWh`) and estimated cost across recent bisque and glaze firings.

### Mini card (`custom:pottery-mini-card`)
- Compact 90 px illustrated banner stopping on the ground bar, with a top-right detail button (`mdi:arrow-expand` / `mdi:arrow-collapse`).

## Prerequisites

- Home Assistant `2024.8.0` or newer.
- A kiln temperature sensor (`temperature_entity`) or auto-discovered `kiln` / `pottery` temperature sensor.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-pottery-card&category=plugin"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open in Marketplace"></a>

Then click **Install** and restart Home Assistant.

Or manually:
1. Open **Settings → Marketplace** in Home Assistant.
2. Open the top-right menu → **Custom repositories**.
3. Add `https://github.com/juju35/ha-pottery-card` as **Dashboard** (`plugin`).
4. Search for **Pottery Kiln Card**, click **Install** and restart Home Assistant.

### Manual

1. Download `pottery-card.js` (and `pottery-card.i18n.*.js` for non-English languages) from the [latest release](https://github.com/juju35/ha-pottery-card/releases).
2. Copy the files into `/config/www/community/ha-pottery-card/`.
3. Add `/local/community/ha-pottery-card/pottery-card.js` as a **JavaScript Module** resource in **Settings → Dashboards → Resources**.
<!-- ha-marketplace:exclude-end -->

## Configuration

### Visual editor

Both `custom:pottery-card` and `custom:pottery-mini-card` include a full visual editor. Lists (`schedule`, `firings`) are configured in YAML only.

### YAML example

```yaml
type: custom:pottery-card
layout: kiln
cone: Cone 6
target_temp: 1220
temperature_entity: sensor.kiln_temperature
energy_entity: sensor.kiln_energy
```

### Options

| Option | Type | Default | Editor | Description |
|---|---|---|---|---|
| `title` | string | Auto | both | Custom header title |
| `layout` | string | `kiln` | both | Card layout: `kiln`, `schedule` or `energy` |
| `illustration` | boolean | `true` | both | Show the 90 px illustrated header |
| `illustration_theme` | string | `auto` | both | `auto` (follows HA theme), `day` or `night` |
| `animations` | boolean | `true` | both | Enable kiln peephole animations |
| `target_temp` | number | `1220` | both | Target firing temperature (°C) |
| `zoom` | boolean | `true` | mini | Show the detail button on `custom:pottery-mini-card` |
| `schedule` | list | — | YAML only | Firing schedule segments (`type`, `rate`, `target`, `hold`) |
| `firings` | list | — | YAML only | Past firings (`name`, `date`, `peak`, `kwh`) |

## Screenshots

| Light | Dark |
|---|---|
| <img src="screenshots/kiln.png" alt="Kiln layout (light)" width="380"> | <img src="screenshots/kiln-dark.png" alt="Kiln layout (dark)" width="380"> |
| <img src="screenshots/schedule.png" alt="Schedule layout (light)" width="380"> | <img src="screenshots/schedule-dark.png" alt="Schedule layout (dark)" width="380"> |
| <img src="screenshots/energy.png" alt="Energy layout (light)" width="380"> | <img src="screenshots/energy-dark.png" alt="Energy layout (dark)" width="380"> |
| <img src="screenshots/mini.png" alt="Mini card (light)" width="380"> | <img src="screenshots/mini-dark.png" alt="Mini card (dark)" width="380"> |

## How it works

The card reads kiln temperature and energy sensors, compares actual temperature against the configured firing schedule across ramps, holds and cooling, and calculates kWh cost per firing.

## Development

```bash
npm install
npm run check
npm test
```

### Releasing

1. Update the version in `package.json`, run `npm install` and add `## X.Y.Z - YYYY-MM-DD` to `CHANGELOG.md`.
2. Merge the bump PR into `main` and run **Release** manually.

## Translations

The card follows Home Assistant's language across 22 languages:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Serbian (Cyrillic) | `sr` |
| Serbian (Latin) | `sr-Latn` |
| Romanian | `ro` |
| Danish | `da` |
| Swedish | `sv` |
| Bulgarian | `bg` |
| Russian | `ru` |
| Ukrainian | `uk` |
| Hungarian | `hu` |
| Slovak | `sk` |
| Czech | `cs` |
| Slovenian | `sl` |
| Latvian | `lv` |
| Greek | `el` |

## License

[MIT](https://github.com/juju35/ha-pottery-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
