export class NetDecodeError extends Error {
  override readonly name = 'NetDecodeError';

  constructor(reason: string) {
    super(`net decode: ${reason}`);
  }
}
