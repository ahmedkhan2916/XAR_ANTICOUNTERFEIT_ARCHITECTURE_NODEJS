import {
    generateEntropyMap
}
from "../Engines/PatternEngine/entropyMap.js";

import {
    compareEntropyMaps
}
from "../Engines/PatternEngine/compareEntropyMaps.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =========================
// LOAD MAPS
// =========================

const originalMap =
    await generateEntropyMap(
        path.join(__dirname, "StressTests", "Original", "XAR_AHMED_XAR1234567_final_final_normalized.png")
    );

const scannedMap =
    await generateEntropyMap(
        path.join(__dirname, "StressTests", "Original", "GeminiAi_Xar1234567Xerox_NOFLASHCompleted.jpg")
    );


// =========================
// COMPARE
// =========================

const result =
    compareEntropyMaps(
        originalMap,
        scannedMap
    );

console.log(result);
