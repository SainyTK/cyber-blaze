import { BROWSER_MODIFIER_CODES, CAPTURE_CANCEL_CODE } from '../constants/default-bindings';
import type { BindingTarget } from '../types';

interface PendingCapture {
  target: BindingTarget;
  resolve(code: string | null): void;
  heldAtStart: Set<string>;
}

export class CodeCapture {
  private pending: PendingCapture | null = null;

  get target(): BindingTarget | null {
    return this.pending?.target ?? null;
  }

  start(target: BindingTarget, heldGamepadCodes: readonly string[]): Promise<string | null> {
    this.finish(null);
    return new Promise((resolve) => {
      this.pending = { target, resolve, heldAtStart: new Set(heldGamepadCodes) };
    });
  }

  finish(code: string | null): void {
    const pending = this.pending;
    if (!pending) {
      return;
    }
    this.pending = null;
    pending.resolve(code);
  }

  offerKey(code: string): void {
    const pending = this.pending;
    if (!pending) {
      return;
    }
    if (code === CAPTURE_CANCEL_CODE) {
      this.finish(null);
      return;
    }
    if (pending.target === 'gamepad' || BROWSER_MODIFIER_CODES.includes(code)) {
      return;
    }
    this.finish(code);
  }

  offerGamepadCodes(codes: readonly string[]): void {
    const pending = this.pending;
    if (!pending) {
      return;
    }
    const heldAtStart = pending.heldAtStart;
    for (const code of heldAtStart) {
      if (!codes.includes(code)) {
        heldAtStart.delete(code);
      }
    }
    const fresh = codes.find((code) => !heldAtStart.has(code));
    if (fresh !== undefined) {
      this.finish(pending.target === 'gamepad' ? fresh : null);
    }
  }
}
