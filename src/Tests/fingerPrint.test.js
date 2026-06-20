import { buildPrintFingerprint } from "../Engines/PatternEngine/buildPrintFingerprint.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const originalMap = path.join(__dirname, "StressTests", "Bended", "testBendOriginal.jpg")
   

const scannedMap = path.join(__dirname, "StressTests", "Bended", "GeminiGeneratedCompleted.jpg")
   


    const result=await buildPrintFingerprint(originalMap,scannedMap)

    console.log("here is the result>>>>>>",result);