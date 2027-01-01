import { PotteryCard } from "./card.js";

export class PotteryMiniCard extends PotteryCard {
  mini = true;

  static getConfigElement() {
    const editor = PotteryCard.getConfigElement();
    editor.mini = true;
    return editor;
  }

  getGridOptions() {
    return this.open ? { columns: 12, min_columns: 6 } : { columns: 6, min_columns: 6 };
  }
}
