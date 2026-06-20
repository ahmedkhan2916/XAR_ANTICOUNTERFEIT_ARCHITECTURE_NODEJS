import crypto from "crypto";
import { createCanvas, loadImage } from "canvas";

const GRID_SIZE = 20;

// skip QR zone
const QR_ZONE = {
  startX: 7,
  endX: 12,
  startY: 7,
  endY: 12
};

function isQRZone(gx, gy) {
  return (
    gx >= QR_ZONE.startX &&
    gx <= QR_ZONE.endX &&
    gy >= QR_ZONE.startY &&
    gy <= QR_ZONE.endY
  );
}

/**
 * ENTROPY (randomness)
 */
function calculateEntropy(values) {
  const freq = {};
  values.forEach(v => {
    freq[v] = (freq[v] || 0) + 1;
  });

  const total = values.length;
  let entropy = 0;

  for (let key in freq) {
    const p = freq[key] / total;
    entropy -= p * Math.log2(p);
  }

  return entropy;
}

/**
 * TEXTURE (edge strength)
 */
function calculateTexture(ctx, x, y, size) {
  let edgeStrength = 0;

  for (let i = x; i < x + size - 1; i++) {
    for (let j = y; j < y + size - 1; j++) {
      const p1 = ctx.getImageData(i, j, 1, 1).data;
      const p2 = ctx.getImageData(i + 1, j, 1, 1).data;
      const p3 = ctx.getImageData(i, j + 1, 1, 1).data;

      const b1 = (p1[0] + p1[1] + p1[2]) / 3;
      const b2 = (p2[0] + p2[1] + p2[2]) / 3;
      const b3 = (p3[0] + p3[1] + p3[2]) / 3;

      edgeStrength += Math.abs(b1 - b2) + Math.abs(b1 - b3);
    }
  }

  return edgeStrength / (size * size);
}

/**
 * MAIN FINGERPRINT
 */
export async function generateFingerprint(imagePath) {

  console.log("image path recieved",imagePath);

  const image = await loadImage(imagePath);

   console.log("Image Loaded>>>>>>>>>>",image.width,image.height);

  const canvas = createCanvas(image.width, image.height);
  const ctx = canvas.getContext("2d");

  ctx.drawImage(image, 0, 0);

  const { width, height } = canvas;

  const cellWidth = Math.floor(width / GRID_SIZE);
  const cellHeight = Math.floor(height / GRID_SIZE);

  const cellValues = [];
  const textureValues = [];

  for (let gx = 0; gx < GRID_SIZE; gx++) {
    for (let gy = 0; gy < GRID_SIZE; gy++) {

      if (isQRZone(gx, gy)) continue;

      let blackCount = 0;
      let total = 0;

      const startX = gx * cellWidth;
      const startY = gy * cellHeight;

      for (let x = startX; x < startX + cellWidth; x++) {
        for (let y = startY; y < startY + cellHeight; y++) {

          const pixel = ctx.getImageData(x, y, 1, 1).data;

          const brightness = (pixel[0] + pixel[1] + pixel[2]) / 3;

          if (brightness < 128) blackCount++;
          total++;
        }
      }

      const density = blackCount / total;

      const quantized = Math.floor(density * 6);
      cellValues.push(quantized);

      // texture
      const texture = calculateTexture(ctx, startX, startY, cellWidth);
      textureValues.push(Number(texture.toFixed(2)));
    }
  }

  // 🔥 ENTROPY
  const entropy = calculateEntropy(cellValues);

  // 🔥 VARIANCE
  const mean =
    cellValues.reduce((a, b) => a + b, 0) / cellValues.length;

  const variance =
    cellValues.reduce((a, b) => a + Math.pow(b - mean, 2), 0) /
    cellValues.length;

  const signatureString =
    cellValues.join(",") +
    "|" +
    textureValues.join(",") +
    "|" +
    entropy.toFixed(3) +
    "|" +
    variance.toFixed(3);

  const hash = crypto
    .createHash("sha256")
    .update(signatureString)
    .digest("hex");

  return {
    hash,
    cells: cellValues,
    texture: textureValues,
    entropy: Number(entropy.toFixed(3)),
    variance: Number(variance.toFixed(3))
  };
}