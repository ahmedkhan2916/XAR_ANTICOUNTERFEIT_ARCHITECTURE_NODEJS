import {
 analyzeMicroTexture
}
from "../Engines/PatternEngine/microTextureEngine.js";

import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const Normalized =
    
        path.join(__dirname, "StressTests", "Original", "SecondTest.jpg")


const result =
 await analyzeMicroTexture(
   Normalized
 );

console.log(result);