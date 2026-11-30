import type { Basket } from './types';

/** Swept crossing of the basket opening, not overlap with the character's head/body. */
export function crossesBasket(previousY: number, currentY: number, itemX: number, radius: number, basket: Basket, previousBasketX = basket.x, previousBasketY = basket.y): boolean {
  const previousBottom = previousY + radius;
  const bottom = currentY + radius;
  const before = previousBottom - previousBasketY;
  const after = bottom - basket.y;
  if (currentY < previousY || before > basket.height || after < 0) return false;
  const t = after === before ? 1 : Math.max(0, Math.min(1, -before / (after - before)));
  const x = previousBasketX + (basket.x - previousBasketX) * t;
  return Math.abs(itemX - x) <= basket.width / 2 + radius * .45;
}
