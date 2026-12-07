const FILLED = '#';

export function glyphPath(rows: readonly string[]): string {
  let path = '';
  rows.forEach((row, y) => {
    let runStart = -1;
    for (let x = 0; x <= row.length; x += 1) {
      const filled = row[x] === FILLED;
      if (filled && runStart < 0) {
        runStart = x;
      }
      if (!filled && runStart >= 0) {
        const length = x - runStart;
        path += `M${runStart} ${y}h${length}v1h${-length}z`;
        runStart = -1;
      }
    }
  });
  return path;
}

export function glyphViewBox(rows: readonly string[]): string {
  const width = rows.reduce((widest, row) => Math.max(widest, row.length), 0);
  return `0 0 ${width} ${rows.length}`;
}
