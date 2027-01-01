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

Compare the temperature of the kiln with the firing schedule through ramps, holds and cooling, then review the energy of each firing.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-pottery-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| Pottery Kiln | `custom:pottery-card` | The illustrated header, then one of three layouts: `kiln`, `schedule`, `energy` |
| Pottery Kiln Mini | `custom:pottery-mini-card` | The header alone; a button unfolds the full card |

## Features

- **Real readings only**: the curve is the history of your sensor; without one, no curve is drawn
- **In your units**: degrees of the sensor, currency of Home Assistant
- Visual editor for both cards
- Light and dark themes, `prefers-reduced-motion` honoured (everything stays still)
- 22 languages, those of Home Assistant; English is used for the others
- **A header that follows the firing**: the ware in the kiln goes from clay to white hot, and the door is shut while the kiln rests
- No external dependency: the scenes and the icons are drawn in SVG

### Pottery Kiln

- **Kiln and curve (`kiln`)**: Temperature, target and energy, with the last 24 hours of the sensor against the planned curve.
- **Firing schedule (`schedule`)**: Each ramp, hold and cooling, with its rate and its state.
- **Energy and history (`energy`)**: The past firings, with their peak, their energy and their cost.

### Pottery Kiln Mini

- The same header, alone, 90 px high
- A detail button that unfolds the full card, and folds it back, as does a click anywhere else

## Supported integrations

| Integration | What the cards read |
|---|---|
| Any temperature sensor of the kiln, such as a thermocouple through [ESPHome](https://www.home-assistant.io/integrations/esphome/) or [MQTT](https://www.home-assistant.io/integrations/mqtt/) | Temperature; found by itself when its name holds « kiln » or « pottery » |
| Any energy sensor in kWh | Energy of the firing under way |
| Any sensor or [dropdown helper](https://www.home-assistant.io/integrations/input_select/) whose state is `idle`, `ramp`, `hold`, `cooling` or `complete` | Phase of the firing |

## Prerequisites

- Home Assistant 2024.8.0 or newer.
- A temperature sensor in the kiln. Keep the safety devices of the kiln: the card shows, it does not control anything.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-pottery-card&category=plugin"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open in Marketplace"></a>

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-pottery-card` — Category: **Dashboard** (Lovelace)
3. Open **Pottery Kiln Card** and click **Install**
4. Restart Home Assistant

### Manual

1. Download `pottery-card.js` (and `pottery-card.i18n.*.js` for non-English languages) from the [latest release](https://github.com/juju35/ha-pottery-card/releases).
2. Copy the files into `/config/www/community/ha-pottery-card/`.
3. Add `/local/community/ha-pottery-card/pottery-card.js` as a **JavaScript Module** resource in **Settings → Dashboards → Resources**.
<!-- ha-marketplace:exclude-end -->

## Configuration

### Visual editor

Both cards have a visual editor. The options marked **YAML only** below are written in the code editor.

### Minimal

```yaml
type: custom:pottery-card
```

### Full example

```yaml
type: custom:pottery-card
layout: kiln
cone: Cone 6
target_temp: 1220
temperature_entity: sensor.kiln_temperature
energy_entity: sensor.kiln_energy
phase_entity: input_select.kiln_phase
cost_per_kwh: 0.2
schedule_curve: [20, 260, 600, 940, 1120, 1220]
schedule:
  - type: ramp
    rate: 100
    target: 600
    done: true
  - type: ramp
    rate: 150
    target: 1220
    active: true
  - type: hold
    target: 1220
    hold: 15
  - type: cooling
    rate: 80
    target: 100
firings:
  - name: Glaze firing
    date: 20 Dec
    peak: 1222
    kwh: 31.4
  - name: Bisque firing
    date: 12 Dec
    peak: 1000
    kwh: 22.8
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `title` | both | `Pottery Kiln` | Title of the card |
| `layout` | both | `kiln` | `kiln`, `schedule` or `energy` |
| `temperature_entity` | both | Auto | Temperature of the kiln |
| `energy_entity` | both | — | Energy of the firing, in kWh |
| `target_temp` | both | — | Target temperature, in the unit of the sensor |
| `phase_entity` | both | — | **YAML only.** Phase of the firing; without it, `ramp` above 150° and `idle` below |
| `animations` | both | `true` | The glow of the peephole |
| `cone` | both | — | **YAML only.** Cone, shown as written |
| `cost_per_kwh` | both | — | **YAML only.** Price of a kWh, for the cost of the firings |
| `schedule` | both | — | **YAML only.** The steps of the firing (see below) |
| `schedule_curve` | both | — | **YAML only.** The planned temperatures, evenly spread over the curve |
| `actual_curve` | both | the history of the sensor | **YAML only.** The readings, written by hand |
| `firings` | both | — | **YAML only.** The past firings (see below) |
| `temperature`, `energy`, `phase` | both | — | **YAML only.** Values written by hand, without an entity |
| `illustration` | both | `true` | The illustrated header; `false` for a classic header with a round icon |
| `illustration_theme` | both | `auto` | `auto` (night with a dark theme, day with a light theme), `day` or `night` |
| `zoom` | mini | `true` | Detail button at the top right: unfolds the full card and back (`false` removes it) |

### Keys of a step (`schedule`)

| Key | Default | Description |
|---|---|---|
| `type` | — | `ramp`, `hold` or `cooling` |
| `rate` | — | Degrees per hour |
| `target` | — | Temperature to reach |
| `hold` | — | Minutes to hold |
| `done`, `active` | `false` | State of the step |

### Keys of a firing (`firings`)

| Key | Default | Description |
|---|---|---|
| `name`, `date` | — | Shown as written |
| `peak` | — | Highest temperature |
| `kwh` | — | Energy used |

## Screenshots

### Animations

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pottery-card/main/screenshots/animation.gif" alt="Pottery Kiln, animated, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-pottery-card/main/screenshots/animation-dark.gif" alt="Pottery Kiln, animated, dark" width="380"> |

### Pottery Kiln

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pottery-card/main/screenshots/kiln.png" alt="Pottery Kiln, kiln and curve, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-pottery-card/main/screenshots/kiln-dark.png" alt="Pottery Kiln, kiln and curve, dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-pottery-card/main/screenshots/schedule.png" alt="Pottery Kiln, firing schedule, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-pottery-card/main/screenshots/schedule-dark.png" alt="Pottery Kiln, firing schedule, dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-pottery-card/main/screenshots/energy.png" alt="Pottery Kiln, energy and history, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-pottery-card/main/screenshots/energy-dark.png" alt="Pottery Kiln, energy and history, dark" width="380"> |

### Pottery Kiln Mini

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pottery-card/main/screenshots/mini.png" alt="Pottery Kiln Mini, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-pottery-card/main/screenshots/mini-dark.png" alt="Pottery Kiln Mini, dark" width="380"> |

## How it works

The curve is read from the history of Home Assistant, at most every 10 minutes and only while the card is on the screen. The steps of the schedule are marked by hand (`done`, `active`): the card does not guess where the firing stands.

The card is redrawn only when something it shows has changed: the other updates of Home Assistant cost nothing, and the page never scrolls by itself.

## Development

```bash
npm ci
npm run build
npm run check
npm test
```

The screenshots are rendered by the **Screenshots** workflow (`npm run screenshots`): do not commit them by hand.

### Releasing

1. Bump `version` in `package.json` and run `npm install` for `package-lock.json`
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-pottery-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`)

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

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-pottery-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
