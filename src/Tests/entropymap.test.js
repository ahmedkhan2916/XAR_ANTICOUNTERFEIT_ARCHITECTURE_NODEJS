import { generateEntropyMap }
from "../Engines/PatternEngine/entropyMap.js"
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const entropyMap =
    await generateEntropyMap(
        path.join(__dirname, "StressTests", "Original", "testingphase3.png")
    );

console.log(entropyMap);
