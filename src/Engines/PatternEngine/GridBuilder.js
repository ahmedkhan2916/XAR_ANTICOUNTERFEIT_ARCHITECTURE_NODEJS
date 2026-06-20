import { createCanvas } from "canvas";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { generateMicroVariation } from "./microVariation.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "../../..");

// CONFIG
const GRID_SIZE = 20;
const CELL_SIZE = 20;
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;

const QR_ZONE = {
  startX: 7,
  endX: 12,
  startY: 7,
  endY: 12
};

/**
 * Deterministic pseudo-random
 */
function pseudoRandom(seed) {
  return (Math.sin(seed * 9999) + 1) / 2;
}

/**
 * Region grouping
 */
function getRegion(x, y) {
  return `${Math.floor(x / 5)}_${Math.floor(y / 5)}`;
}

/**
 * Main Anchors (QR-like)
 */
function isAnchor(gridX, gridY) {
  return (
    (gridX < 3 && gridY < 3) || // top-left
    (gridX > GRID_SIZE - 4 && gridY < 3) || // top-right
    (gridX < 3 && gridY > GRID_SIZE - 4) || // bottom-left
    (gridX > GRID_SIZE - 4 && gridY > GRID_SIZE - 4) // bottom-right
  );
}

/**
 * Balanced Edge Anchors (FIXED)
 */
function isEdgeAnchor(gridX, gridY) {
  return (
    (gridX === 0 && gridY % 2 === 0) ||
    (gridY === 0 && gridX % 2 === 0) ||
    (gridX === GRID_SIZE - 1 && gridY % 2 === 0) ||
    (gridY === GRID_SIZE - 1 && gridX % 2 === 0)
  );
}

/**
 * Draw single square
 */
function drawSquare(ctx, variation, gridX, gridY, size) {
  let { dotSize, shiftX, shiftY, density, patternType } = variation;

  const x = gridX * size;
  const y = gridY * size;

  // --- CELL BORDER
  ctx.strokeStyle = "black";
  ctx.lineWidth = 0.4;
  ctx.strokeRect(x, y, size, size);

  // --- STRONG QR-LIKE ANCHORS
  if (isAnchor(gridX, gridY)) {
    ctx.fillStyle = "black";
    ctx.fillRect(x + size * 0.15, y + size * 0.15, size * 0.7, size * 0.7);

    ctx.fillStyle = "white";
    ctx.fillRect(x + size * 0.3, y + size * 0.3, size * 0.4, size * 0.4);

    ctx.fillStyle = "black";
    ctx.fillRect(x + size * 0.4, y + size * 0.4, size * 0.2, size * 0.2);
    return;
  }

  // --- EDGE STRUCTURE (FIXED SIZE + SPACING)
  if (isEdgeAnchor(gridX, gridY)) {
    ctx.fillStyle = "black";
    ctx.fillRect(x + size * 0.35, y + size * 0.35, size * 0.3, size * 0.3);
    return;
  }

  // --- SILENT CELLS (noise control)
  if ((gridX + gridY) % 3 === 0) return;

  const region = getRegion(gridX, gridY);
  const regionBias = pseudoRandom(region.length + gridX + gridY);

  ctx.fillStyle = "black";
  density = Math.min(density, 4);

  // --- PATTERN TYPES

  // 0 → mini square
  if (patternType === 0) {
    ctx.fillRect(
      x + size * 0.3 + shiftX,
      y + size * 0.3 + shiftY,
      size * 0.4,
      size * 0.4
    );
  }

  // 1 → dot grid
  if (patternType === 1) {
    for (let i = 0; i < density; i++) {
      for (let j = 0; j < density; j++) {
        ctx.beginPath();
        ctx.arc(
          x + (i + 0.5) * (size / density),
          y + (j + 0.5) * (size / density),
          dotSize / 3,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  }

  // 2 → diagonal
  if (patternType === 2) {
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 2);
    ctx.lineTo(x + size - 2, y + size - 2);
    ctx.stroke();
  }

  // 3 → deterministic micro dots
  if (patternType === 3) {
    for (let i = 0; i < density; i++) {
      const seed = (gridX + gridY + i) * 0.7;
      const px = pseudoRandom(seed) * size;
      const py = pseudoRandom(seed + 1) * size;

      ctx.beginPath();
      ctx.arc(x + px, y + py, dotSize / 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // --- EXTRA REGION FEATURE
  if (regionBias > 0.7) {
    ctx.beginPath();
    ctx.arc(
      x + size * 0.5,
      y + size * 0.5,
      dotSize / 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}

/**
 * Generate pattern
 */
export function generatePatternImage(
  productId,
  outputDir = path.join(PROJECT_ROOT, "outputs")
) {
  const canvas = createCanvas(CANVAS_SIZE, CANVAS_SIZE);
  const ctx = canvas.getContext("2d");

  // background
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  for (let x = 0; x < GRID_SIZE; x++) {
    for (let y = 0; y < GRID_SIZE; y++) {
      //Skip QR zone
      if (
        x >= QR_ZONE.startX &&
        x <= QR_ZONE.endX &&
        y >= QR_ZONE.startY &&
        y <= QR_ZONE.endY
      ) {
        continue;
      }

      const variation = generateMicroVariation(productId, x, y);
      drawSquare(ctx, variation, x, y, CELL_SIZE);
    }
  }

  //QR ZONE BORDER
  ctx.strokeStyle = "black";
  ctx.lineWidth = 1;

  const qrSize = (QR_ZONE.endX - QR_ZONE.startX + 1) * CELL_SIZE;

  ctx.strokeRect(
    QR_ZONE.startX * CELL_SIZE,
    QR_ZONE.startY * CELL_SIZE,
    qrSize,
    qrSize
  );

  // SAVE
  fs.mkdirSync(outputDir, { recursive: true });

  const outputPath = path.join(outputDir, `${productId}.png`);
  fs.writeFileSync(outputPath, canvas.toBuffer("image/png"));

  console.log(`Pattern generated: ${outputPath}`);
  return outputPath;
}
