# Changelog

## 1.0.1 - 2027-01-02

### Fixes
- After a change in the editor, the card no longer stays empty for a few seconds
- Without its phase, a kiln in °F is taken as firing from the same temperature as one in °C

## 1.0.0 - 2026-12-31

### Features
- **Pottery Kiln card (`custom:pottery-card`)** with three layouts: kiln and curve (`kiln`), firing schedule (`schedule`), energy and history (`energy`).
- **Pottery Kiln Mini card (`custom:pottery-mini-card`)**: the illustrated header alone, and a button that unfolds the full card; a click anywhere else folds it back.
- **Real readings only**: the curve is the history of your sensor; without one, no curve is drawn.
- **In your units**: degrees of the sensor, currency of Home Assistant.
- **Visual editor** for both cards, light and dark themes, 22 languages.
- **A header that follows the firing**: the ware in the kiln goes from clay to white hot, and the door is shut while the kiln rests.
