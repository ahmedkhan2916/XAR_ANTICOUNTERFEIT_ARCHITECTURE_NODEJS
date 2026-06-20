export function compareEntropyMaps(
    originalMap,
    scannedMap
) {

    // =========================
    // VALIDATION
    // =========================

    if (
        originalMap.length !== scannedMap.length
    ) {
        throw new Error(
            "Entropy map sizes do not match"
        );
    }

    const gridSize = originalMap.length;

    let totalDifference = 0;

    let survivingRegions = 0;

    let collapsedRegions = 0;

    let totalRegions = 0;

    const regionDifferences = [];

    // =========================
    // COMPARE EACH REGION
    // =========================

    for (let row = 0; row < gridSize; row++) {

        for (
            let col = 0;
            col < gridSize;
            col++
        ) {

            const original =
                originalMap[row][col];

            const scanned =
                scannedMap[row][col];

            const difference =
                Math.abs(
                    original - scanned
                );

            regionDifferences.push(
                Number(
                    difference.toFixed(3)
                )
            );

            totalDifference += difference;

            totalRegions++;

            // =====================
            // SURVIVAL LOGIC
            // =====================

            if (difference < 1.0) {

                survivingRegions++;

            } else {

                collapsedRegions++;
            }
        }
    }

    // =========================
    // FINAL SCORES
    // =========================

    const averageDifference =
        totalDifference / totalRegions;

    const survivalRate =
        survivingRegions / totalRegions;

    const collapseRate =
        collapsedRegions / totalRegions;

    // =========================
    // DECISION
    // =========================

    let verdict = "GENUINE";

    if (collapseRate > 0.40) {

        verdict = "SUSPICIOUS";
    }

    if (collapseRate > 0.50) {

        verdict = "FAKE";
    }

    return {

        verdict,

        averageDifference:
            Number(
                averageDifference.toFixed(3)
            ),

        survivalRate:
            Number(
                survivalRate.toFixed(3)
            ),

        collapseRate:
            Number(
                collapseRate.toFixed(3)
            ),

        survivingRegions,

        collapsedRegions,

        totalRegions,

        regionDifferences
    };
}