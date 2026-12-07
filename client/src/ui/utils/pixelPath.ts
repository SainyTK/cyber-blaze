export function pixelPath(rows: readonly string[]): string {
  const segments: string[] = [];
  rows.forEach((row, y) => {
    let start = -1;
    for (let x = 0; x <= row.length; x += 1) {
      const filled = x < row.length && row[x] !== '.';
      if (filled && start < 0) {
        start = x;
      }
      if (!filled && start >= 0) {
        segments.push(`M${start} ${y}h${x - start}v1h${start - x}z`);
        start = -1;
      }
    }
  });
  return segments.join('');
}
