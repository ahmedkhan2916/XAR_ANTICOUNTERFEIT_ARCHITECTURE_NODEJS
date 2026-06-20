import sharp from "sharp";


// ======================================
// MICROTEXTURE ANALYSIS
// ======================================

export async function analyzeMicroTexture(
    imagePath
) {

    // -------------------------
    // LOAD IMAGE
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

    let totalVariance = 0;

    let edgeEnergy = 0;

    // =========================
    // LOOP PIXELS
    // =========================

    for (let y = 1; y < height - 1; y++) {

        for (let x = 1; x < width - 1; x++) {

            const idx = y * width + x;

            const center = data[idx];

            const right =
                data[idx + 1];

            const bottom =
                data[idx + width];

            // ---------------------
            // EDGE DIFFERENCE
            // ---------------------

            const edgeDiff =
                Math.abs(center - right)
                +
                Math.abs(center - bottom);

                edgeEnergy += edgeDiff;

            // ---------------------
            // LOCAL VARIANCE
            // ---------------------

            totalVariance +=
                Math.pow(edgeDiff, 2);
        }
    }

    // =========================
    // NORMALIZE SCORES
    // =========================

    const pixelCount =
        width * height;

    const averageEdgeEnergy =
        edgeEnergy / pixelCount;

    const averageVariance =
        totalVariance / pixelCount;

    // =========================
    // SCORE
    // =========================

    return {

        averageEdgeEnergy:
            Number(
                averageEdgeEnergy.toFixed(3)
            ),

        averageVariance:
            Number(
                averageVariance.toFixed(3)
            )
    };
}