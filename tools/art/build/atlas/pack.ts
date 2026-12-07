import { ATLAS } from '../constants';

export interface PackItem {
  width: number;
  height: number;
}

export interface Placement {
  page: number;
  x: number;
  y: number;
}

export interface PageSize {
  width: number;
  height: number;
}

export interface Packing {
  placements: Placement[];
  pages: PageSize[];
}

function packAtWidth(items: PackItem[], order: number[], pageWidth: number): Packing {
  const placements: Placement[] = new Array(items.length);
  const pages: PageSize[] = [];
  let x = ATLAS.padding;
  let y = ATLAS.padding;
  let shelfHeight = 0;
  const closePage = (): void => {
    pages.push({ width: pageWidth, height: y + shelfHeight + ATLAS.padding });
    x = ATLAS.padding;
    y = ATLAS.padding;
    shelfHeight = 0;
  };
  for (const index of order) {
    const item = items[index];
    if (x + item.width + ATLAS.padding > pageWidth && x > ATLAS.padding) {
      x = ATLAS.padding;
      y += shelfHeight + ATLAS.padding;
      shelfHeight = 0;
    }
    if (y + item.height + ATLAS.padding > ATLAS.maxPageSize && y > ATLAS.padding) {
      closePage();
    }
    placements[index] = { page: pages.length, x, y };
    x += item.width + ATLAS.padding;
    shelfHeight = Math.max(shelfHeight, item.height);
  }
  if (items.length > 0) {
    closePage();
  }
  return { placements, pages };
}

export function packShelves(items: PackItem[]): Packing {
  const largest = items.reduce((size, item) => Math.max(size, item.width, item.height), 0);
  if (largest + ATLAS.padding * 2 > ATLAS.maxPageSize) {
    throw new Error(`A frame of ${largest} pixels does not fit on an atlas page`);
  }
  const order = items.map((_, index) => index);
  order.sort(
    (first, second) =>
      items[second].height - items[first].height || items[second].width - items[first].width,
  );
  let packing = packAtWidth(items, order, ATLAS.maxPageSize);
  for (let width = ATLAS.maxPageSize / 2; width >= ATLAS.minPageSize; width /= 2) {
    const tighter = packAtWidth(items, order, width);
    if (tighter.pages.length !== 1 || tighter.pages[0].height > width) {
      break;
    }
    packing = tighter;
  }
  return packing;
}
