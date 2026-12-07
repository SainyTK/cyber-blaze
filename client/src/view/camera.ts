const FOLLOW_RATE = 5.5;
const ZOOM_RATE = 2.6;
const MAX_SPEED = 420;
const MAX_ZOOM_OUT = 1.5;
const LOOK_AHEAD = 22;
const VERTICAL_BIAS = -26;
const SPREAD_MARGIN_X = 190;
const SPREAD_MARGIN_Y = 130;
const SHAKE_PIXELS = 7;
const SHAKE_DECAY = 2.4;

export interface CameraTarget {
  x: number;
  y: number;
  facing: number;
}

export interface CameraFocus {
  x: number;
  y: number;
  weight: number;
  zoom: number;
}

export interface CameraView {
  left: number;
  top: number;
  width: number;
  height: number;
  zoom: number;
}

export class Camera {
  private x = 0;
  private y = 0;
  private zoom = 1;
  private trauma = 0;
  private placed = false;
  readonly view: CameraView = { left: 0, top: 0, width: 480, height: 270, zoom: 1 };

  get maxZoom(): number {
    return MAX_ZOOM_OUT;
  }

  get centerX(): number {
    return this.x;
  }

  get centerY(): number {
    return this.y;
  }

  reset(): void {
    this.placed = false;
    this.trauma = 0;
  }

  addShake(amount: number): void {
    this.trauma = Math.min(1, this.trauma + amount);
  }

  update(
    targets: CameraTarget[],
    focus: CameraFocus | null,
    baseWidth: number,
    baseHeight: number,
    stageWidth: number,
    stageHeight: number,
    deltaSeconds: number,
    shakeScale: number,
  ): CameraView {
    let targetX = this.x;
    let targetY = this.y;
    let targetZoom = 1;
    if (targets.length > 0) {
      let minX = Number.POSITIVE_INFINITY;
      let maxX = Number.NEGATIVE_INFINITY;
      let minY = Number.POSITIVE_INFINITY;
      let maxY = Number.NEGATIVE_INFINITY;
      let facing = 0;
      for (const target of targets) {
        minX = Math.min(minX, target.x);
        maxX = Math.max(maxX, target.x);
        minY = Math.min(minY, target.y);
        maxY = Math.max(maxY, target.y);
        facing += target.facing;
      }
      targetX = (minX + maxX) / 2 + (facing / targets.length) * LOOK_AHEAD;
      targetY = (minY + maxY) / 2 + VERTICAL_BIAS;
      targetZoom = Math.max(
        1,
        (maxX - minX + SPREAD_MARGIN_X) / baseWidth,
        (maxY - minY + SPREAD_MARGIN_Y) / baseHeight,
      );
    }
    if (focus) {
      targetX += (focus.x - targetX) * focus.weight;
      targetY += (focus.y - targetY) * focus.weight;
      targetZoom += (focus.zoom - targetZoom) * focus.weight;
    }
    targetZoom = Math.min(MAX_ZOOM_OUT, Math.max(0.86, targetZoom));
    targetZoom = Math.min(
      targetZoom,
      stageWidth / baseWidth,
      Math.max(1, stageHeight / baseHeight),
    );
    if (!this.placed) {
      this.x = targetX;
      this.y = targetY;
      this.zoom = targetZoom;
      this.placed = true;
    } else {
      const follow = 1 - Math.exp(-deltaSeconds * FOLLOW_RATE);
      const limit = MAX_SPEED * deltaSeconds;
      const stepX = (targetX - this.x) * follow;
      const stepY = (targetY - this.y) * follow;
      this.x += Math.max(-limit, Math.min(limit, stepX));
      this.y += Math.max(-limit, Math.min(limit, stepY));
      this.zoom += (targetZoom - this.zoom) * (1 - Math.exp(-deltaSeconds * ZOOM_RATE));
    }
    const width = Math.ceil(baseWidth * this.zoom);
    const height = Math.ceil(baseHeight * this.zoom);
    const halfWidth = width / 2;
    const halfHeight = height / 2;
    this.x =
      width >= stageWidth
        ? stageWidth / 2
        : Math.min(stageWidth - halfWidth, Math.max(halfWidth, this.x));
    this.y =
      height >= stageHeight
        ? stageHeight - halfHeight
        : Math.min(stageHeight - halfHeight, Math.max(halfHeight, this.y));
    this.trauma = Math.max(0, this.trauma - deltaSeconds * SHAKE_DECAY);
    const shake = this.trauma * this.trauma * SHAKE_PIXELS * shakeScale;
    const shakeX = shake > 0.3 ? (Math.random() * 2 - 1) * shake : 0;
    const shakeY = shake > 0.3 ? (Math.random() * 2 - 1) * shake : 0;
    this.view.left = Math.round(this.x - halfWidth + shakeX);
    this.view.top = Math.round(this.y - halfHeight + shakeY);
    this.view.width = width;
    this.view.height = height;
    this.view.zoom = this.zoom;
    return this.view;
  }
}
