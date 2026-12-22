export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 675;

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

// マス目 (columns x rows) 上の正方形タイル。1マスを 16:9 とするので、タイルも常に 16:9 になる
interface Tile {
  col: number;
  row: number;
  size: number;
}

// 大きいタイルから順に、左上の空きへ詰める。入りきらなければ null
function placeTiles(gridSize: number, sizes: number[]): Tile[] | null {
  const used = Array.from({ length: gridSize }, () => new Array<boolean>(gridSize).fill(false));
  const tiles: Tile[] = [];

  const isFree = (col: number, row: number, size: number) => {
    if (col + size > gridSize || row + size > gridSize) return false;
    for (let r = row; r < row + size; r++) {
      for (let c = col; c < col + size; c++) {
        if (used[r][c]) return false;
      }
    }
    return true;
  };

  for (const size of sizes) {
    let placed = false;
    for (let row = 0; row < gridSize && !placed; row++) {
      for (let col = 0; col < gridSize && !placed; col++) {
        if (!isFree(col, row, size)) continue;
        for (let r = row; r < row + size; r++) used[r].fill(true, col, col + size);
        tiles.push({ col, row, size });
        placed = true;
      }
    }
    if (!placed) return null;
  }

  // 一覧の並び順と見た目の順 (左上から右下) をそろえる
  return tiles.sort((a, b) => a.row - b.row || a.col - b.col);
}

// 隙間なく敷き詰める配置。2・3・5件は 16:9 のタイルだけでは敷き詰められないので null
function mosaicLayout(count: number): Rect[] | null {
  if (count === 2 || count === 3 || count === 5) return null;

  // N x N マスを 1〜3 マス角のタイルでちょうど count 枚に分ける。
  // N が小さいほど最小の画像が大きくなるので、小さい N から探す
  for (let gridSize = Math.ceil(Math.sqrt(count)); ; gridSize++) {
    const surplus = gridSize * gridSize - count;
    // 3マス角は8マス分、2マス角は3マス分、1マスのタイルより枚数を減らせる
    for (let large = 0; large * 8 <= surplus; large++) {
      if ((surplus - large * 8) % 3 !== 0) continue;
      const medium = (surplus - large * 8) / 3;
      const small = count - large - medium;
      if (small < 0) continue;

      const tiles = placeTiles(gridSize, [
        ...new Array<number>(large).fill(3),
        ...new Array<number>(medium).fill(2),
        ...new Array<number>(small).fill(1),
      ]);
      if (!tiles) continue;

      const cellWidth = CANVAS_WIDTH / gridSize;
      const cellHeight = CANVAS_HEIGHT / gridSize;
      return tiles.map(({ col, row, size }) => ({
        x: col * cellWidth,
        y: row * cellHeight,
        width: size * cellWidth,
        height: size * cellHeight,
      }));
    }
  }
}

// 各行の枚数をほぼ均等にし、行ごとに横幅いっぱいまで広げる配置。
// 画像どうしの隙間はなく、余白が出る場合は上下か左右の帯だけになる
function rowLayout(count: number, rowCount: number): Rect[] {
  // 余りは下の行に回し、上の行ほど画像を大きくする
  const base = Math.floor(count / rowCount);
  const longerRows = count % rowCount;
  const rows = Array.from({ length: rowCount }, (_, i) =>
    i < rowCount - longerRows ? base : base + 1
  );

  const fullHeight = rows.reduce((sum, columns) => sum + CANVAS_HEIGHT / columns, 0);
  const scale = Math.min(1, CANVAS_HEIGHT / fullHeight);
  const left = (CANVAS_WIDTH - CANVAS_WIDTH * scale) / 2;
  let y = (CANVAS_HEIGHT - fullHeight * scale) / 2;

  return rows.flatMap((columns) => {
    const width = (CANVAS_WIDTH * scale) / columns;
    const height = (CANVAS_HEIGHT * scale) / columns;
    const row = Array.from({ length: columns }, (_, i) => ({ x: left + i * width, y, width, height }));
    y += height;
    return row;
  });
}

// SNS のタイムラインで縮小されても見やすいかの目安。
// 最小の画像が大きく、余白が少なく、大きさの差が小さいほど高い
function readability(frames: Rect[]): number {
  const widths = frames.map((frame) => frame.width);
  const smallest = Math.min(...widths);
  const largest = Math.max(...widths);
  const covered =
    frames.reduce((sum, frame) => sum + frame.width * frame.height, 0) /
    (CANVAS_WIDTH * CANVAS_HEIGHT);
  return smallest * covered * (smallest / largest) ** 0.25;
}

/** count 枚の 16:9 画像を、キャンバスに見やすく並べたときの各画像の枠 */
export function calculateLayout(count: number): Rect[] {
  if (count <= 0) return [];

  const candidates = Array.from({ length: count }, (_, i) => rowLayout(count, i + 1));
  const mosaic = mosaicLayout(count);
  if (mosaic) candidates.push(mosaic);

  let best = candidates[0];
  let bestScore = readability(best);
  for (const candidate of candidates.slice(1)) {
    const score = readability(candidate);
    if (score > bestScore) {
      best = candidate;
      bestScore = score;
    }
  }

  // 隣り合う枠の境界を同じ整数ピクセルに丸め、継ぎ目に細い線が出ないようにする。
  // 計算誤差で隣どうしの丸め方がずれないよう、先に桁を落とす
  const snap = (value: number) => Math.round(Number(value.toFixed(6)));
  return best.map((frame) => {
    const x = snap(frame.x);
    const y = snap(frame.y);
    return {
      x,
      y,
      width: snap(frame.x + frame.width) - x,
      height: snap(frame.y + frame.height) - y,
    };
  });
}

/** 画像全体が見えるように枠内へ収める。丸めで生じる 3px 未満の差は、枠いっぱいに広げて吸収する */
export function fitImage(frame: Rect, imageWidth: number, imageHeight: number): Rect {
  const scale = Math.min(frame.width / imageWidth, frame.height / imageHeight);
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  if (frame.width - width < 3 && frame.height - height < 3) return frame;

  return {
    x: frame.x + (frame.width - width) / 2,
    y: frame.y + (frame.height - height) / 2,
    width,
    height,
  };
}
