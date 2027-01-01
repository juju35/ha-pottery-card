import { pickerDefine } from "../card-picker.js";
import { PotteryCard } from "./card.js";
import { PotteryCardEditor } from "./editor.js";
import { PotteryMiniCard } from "./mini.js";

const POTTERY_CARD_VERSION = "__VERSION__";

pickerDefine("pottery-card-editor", PotteryCardEditor);
for (const [type, Card] of [
  ["pottery-card", PotteryCard],
  ["pottery-mini-card", PotteryMiniCard],
]) {
  pickerDefine(type, Card);
  (window.customCards ??= []).push({
    type,
    version: POTTERY_CARD_VERSION,
    name: type === "pottery-card" ? "Pottery Kiln" : "Pottery Kiln Mini",
    preview: true,
    description: "Compare kiln temperature with the firing schedule through ramps, holds and cooling, then review energy use",
    documentationURL: "https://github.com/juju35/ha-pottery-card",
  });
}

console.info(`%c HA-POTTERY-CARD %c v${POTTERY_CARD_VERSION} `, "background:#ea580c;color:#fff;font-weight:700", "");
