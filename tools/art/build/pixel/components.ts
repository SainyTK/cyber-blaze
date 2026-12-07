import type { Mask } from '../types';

export interface Component {
  area: number;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  sumX: number;
  sumY: number;
}

export interface Labelling {
  labels: Int32Array;
  components: Component[];
}

export function labelComponents(mask: Mask): Labelling {
  const { width, height, data } = mask;
  const labels = new Int32Array(width * height);
  const components: Component[] = [];
  const stack = new Int32Array(width * height);
  for (let seed = 0; seed < data.length; seed++) {
    if (data[seed] === 0 || labels[seed] !== 0) {
      continue;
    }
    const label = components.length + 1;
    const component: Component = {
      area: 0,
      minX: width,
      minY: height,
      maxX: -1,
      maxY: -1,
      sumX: 0,
      sumY: 0,
    };
    let size = 1;
    stack[0] = seed;
    labels[seed] = label;
    while (size > 0) {
      size -= 1;
      const index = stack[size];
      const x = index % width;
      const y = (index - x) / width;
      component.area += 1;
      component.sumX += x;
      component.sumY += y;
      component.minX = Math.min(component.minX, x);
      component.maxX = Math.max(component.maxX, x);
      component.minY = Math.min(component.minY, y);
      component.maxY = Math.max(component.maxY, y);
      for (let nearY = Math.max(0, y - 1); nearY <= Math.min(height - 1, y + 1); nearY++) {
        for (let nearX = Math.max(0, x - 1); nearX <= Math.min(width - 1, x + 1); nearX++) {
          const near = nearY * width + nearX;
          if (data[near] === 1 && labels[near] === 0) {
            labels[near] = label;
            stack[size] = near;
            size += 1;
          }
        }
      }
    }
    components.push(component);
  }
  return { labels, components };
}
