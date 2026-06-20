import sharp from "sharp";


// =======================================
// CALCULATE SHANNON ENTROPY
// =======================================

function calculateEntropy(pixelArray) {

    const histogram = new Array(256).fill(0);

    // Count pixel frequencies
    for (const pixel of pixelArray) {
        histogram[pixel]++;
    }

    const total = pixelArray.length;

    let entropy = 0;

    for (const count of histogram) {

        if (count === 0) continue;

        const probability = count / total;

        entropy -= probability * Math.log2(probability);
    }

    return entropy;
}


// =======================================
// GENERATE ENTROPY MAP
// =======================================

export async function generateEntropyMap(
    imagePath,
    gridSize = 20
) {

    // -------------------------
    // LOAD IMAGE AS GRAYSCALE
    // -------------------------

    const {
        data,
        info
    } = await sharp(imagePath)
        .grayscale()
        .raw()
        .toBuffer({ resolveWithObject: true });

    const width = info.width;
    const height = info.height;

    const cellWidth = Math.floor(width / gridSize);
    const cellHeight = Math.floor(height / gridSize);

    const entropyMap = [];

    // -------------------------
    // LOOP THROUGH GRID
    // -------------------------

    for (let row = 0; row < gridSize; row++) {

        const rowValues = [];

        for (let col = 0; col < gridSize; col++) {

            const pixels = [];

            const startX = col * cellWidth;
            const startY = row * cellHeight;

            // -------------------------
            // EXTRACT CELL PIXELS
            // -------------------------

            for (let y = startY; y < startY + cellHeight; y++) {

                for (let x = startX; x < startX + cellWidth; x++) {

                    const idx = y * width + x;

                    pixels.push(data[idx]);
                }
            }

            // -------------------------
            // CALCULATE ENTROPY
            // -------------------------

            const entropy = calculateEntropy(pixels);

            rowValues.push(
                Number(entropy.toFixed(3))
            );
        }

        entropyMap.push(rowValues);
    }

    return entropyMap;
}