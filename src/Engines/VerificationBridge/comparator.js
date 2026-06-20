// comparator.js

// 🔁 must match your grid + QR zone
const GRID_SIZE = 20;
const QR_ZONE = {
  startX: 7,
  endX: 12,
  startY: 7,
  endY: 12
};

// noise tolerance (camera/print)
const CELL_TOLERANCE = 1;       // ±1 → ignore
const DAMAGE_THRESHOLD = 2;     // >=2 → considered damaged

// weights
const WEIGHTS = {
  anchor: 2.2,
  edge: 1.3,
  normal: 1.0
};

// ---- helpers ----
function isQRZone(gx, gy) {
  return (
    gx >= QR_ZONE.startX &&
    gx <= QR_ZONE.endX &&
    gy >= QR_ZONE.startY &&
    gy <= QR_ZONE.endY
  );
}

function isAnchor(gx, gy) {
  return (
    (gx < 3 && gy < 3) ||
    (gx > GRID_SIZE - 4 && gy < 3) ||
    (gx < 3 && gy > GRID_SIZE - 4)
  );
}

function isEdge(gx, gy) {
  return (
    gx === 0 ||
    gy === 0 ||
    gx === GRID_SIZE - 1 ||
    gy === GRID_SIZE - 1
  );
}

function calculateVariance(cells) {
  if (!Array.isArray(cells) || cells.length === 0) {
    return 0;
  }

  const mean = cells.reduce((sum, value) => sum + value, 0) / cells.length;
  const variance =
    cells.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) /
    cells.length;

  return Number(variance.toFixed(3));
}

/**
 * Build a 2D diff map (for spatial damage analysis)
 */
function buildDiffGrid(cellsA, cellsB) {
  const grid = [];
  let idx = 0;

  for (let gx = 0; gx < GRID_SIZE; gx++) {
    const row = [];
    for (let gy = 0; gy < GRID_SIZE; gy++) {
      if (isQRZone(gx, gy)) {
        row.push(0);
        continue;
      }
      const a = cellsA[idx];
      const b = cellsB[idx];
      let diff = Math.abs(a - b);
      if (diff <= CELL_TOLERANCE) diff = 0;
      row.push(diff);
      idx++;
    }
    grid.push(row);
  }

  return grid;
}

/**
 * Largest connected damaged region (BFS)
 */
function largestDamageCluster(diffGrid) {
  const visited = Array.from({ length: GRID_SIZE }, () =>
    Array(GRID_SIZE).fill(false)
  );

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];

  let maxCluster = 0;

  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      if (visited[i][j]) continue;
      if (diffGrid[i][j] < DAMAGE_THRESHOLD) continue;

      let queue = [[i, j]];
      visited[i][j] = true;
      let size = 0;

      while (queue.length) {
        const [x, y] = queue.shift();
        size++;

        for (let [dx, dy] of dirs) {
          const nx = x + dx;
          const ny = y + dy;

          if (
            nx >= 0 &&
            ny >= 0 &&
            nx < GRID_SIZE &&
            ny < GRID_SIZE &&
            !visited[nx][ny] &&
            diffGrid[nx][ny] >= DAMAGE_THRESHOLD
          ) {
            visited[nx][ny] = true;
            queue.push([nx, ny]);
          }
        }
      }

      maxCluster = Math.max(maxCluster, size);
    }
  }

  return maxCluster;
}


function compareTexture(a, b) {
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff += Math.abs(a[i] - b[i]);
  }
  return diff / a.length;
}


/**
 * Compare fingerprints (strong version)
 */
export function compareFingerprints(original, scanned) {
  const cellsA = original.cells;
  const cellsB = scanned.cells;

  if (!cellsA || !cellsB) {
    throw new Error("Invalid fingerprint data");
  }

  const len = Math.min(cellsA.length, cellsB.length);

  let totalDiff = 0;
  let weightedTotal = 0;
  let maxDiff = 0;
  let damagedCells = 0;
  let outliers = 0;

  let index = 0;
  

  for (let gx = 0; gx < GRID_SIZE; gx++) {
    for (let gy = 0; gy < GRID_SIZE; gy++) {

      if (isQRZone(gx, gy)) continue;
      if (index >= len) break;

      const a = cellsA[index];
      const b = cellsB[index];

      let diff = Math.abs(a - b);

      // tolerance
      if (diff <= CELL_TOLERANCE) diff = 0;

      // detect damage
      if (diff >= DAMAGE_THRESHOLD) damagedCells++;

      if (diff >= 4) outliers++; // extreme mismatch

      // weight
      let weight = WEIGHTS.normal;
      if (isAnchor(gx, gy)) weight = WEIGHTS.anchor;
      else if (isEdge(gx, gy)) weight = WEIGHTS.edge;

      // soft penalty curve (not linear)
      const penalty = diff === 0 ? 0 : Math.pow(diff, 1.3);

      totalDiff += penalty * weight;
      weightedTotal += weight;

      maxDiff = Math.max(maxDiff, diff);

      index++;
    }
  }

  const avgDiff = totalDiff / (weightedTotal || 1);

  // similarity score (more stable curve)
  const score = Math.max(0, 100 - avgDiff * 18);

  const damageRatio = damagedCells / (len || 1);
  const outlierRatio = outliers / (len || 1);

  // spatial analysis
  const diffGrid = buildDiffGrid(cellsA, cellsB);
  const largestCluster = largestDamageCluster(diffGrid);

  return {
    avgDiff: Number(avgDiff.toFixed(3)),
    maxDiff,
    score: Number(score.toFixed(2)),
    damageRatio: Number(damageRatio.toFixed(3)),
    outlierRatio: Number(outlierRatio.toFixed(3)),
    largestCluster
  };
}

/**
 * Decision engine (strong + realistic)
 */
export function verifyPattern(original, scanned) {
  const base = compareFingerprints(original, scanned);

  const textureDiff = compareTexture(
    original.texture,
    scanned.texture
  );

  const entropyDrop = original.entropy - scanned.entropy;
  const varianceDrop = original.variance - scanned.variance;

  // 🚨 FLATTENING
  if (entropyDrop > 1.5 || varianceDrop > 0.2) {
    return {
      status: "TAMPERED",
      reason: "Pattern lost randomness",
      entropyDrop,
      varianceDrop
    };
  }

  // 🚨 TEXTURE DAMAGE
  if (textureDiff > 0.8) {
    return {
      status: "TAMPERED",
      reason: "Texture mismatch",
      textureDiff
    };
  }

  // 🟢 GOOD
  if (base.score > 90) {
    return {
      status: "GENUINE",
      confidence: "HIGH",
      score: base.score
    };
  }

  return {
    status: "SUSPICIOUS",
    confidence: "LOW",
    score: base.score
  };
}