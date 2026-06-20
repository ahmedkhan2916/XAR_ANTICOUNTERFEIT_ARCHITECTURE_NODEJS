// import { generatePatternImage } from "../Engines/PatternEngine/GridBuilder.js";

// generatePatternImage("XAR8882066763");

// import { generateFingerprint } from "../engines/patternEngine/fingerprint.js";

// const path = "outputs/XAR8882066763.png";

// const result = await generateFingerprint(path);

// console.log("Fingerprint:", result);




// import { generateFingerprint } from "../Engines/PatternEngine/fingerPrint.js";
// import { verifyPattern } from "../Engines/VerificationBridge/comparator.js";
// import { fileURLToPath } from 'url';
// import path from 'path';

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// // __dirname gives the path to the current folder (tests)
// const originalPath = path.join(__dirname, 'StressTests', 'Original', 'testAgain.jpg');
// const scannedPath = path.join(__dirname, 'StressTests', 'Original', 'GenuineChecked.png');


// console.log("hello world")

// const originalPath = "StressTests/Original/testingNormalized.png";
// const scannedPath = "outputs/XAR999_finalSCCCCCCCC.png"; // same for now
// const scannedPath = "StressTests/Original/Original4.png";

// const original = await generateFingerprint(originalPath);
// const scanned = await generateFingerprint(scannedPath);

// console.log(original,scanned)

// const result = verifyPattern(original, scanned);

// console.log("Verification Result:", result);




import { generatePatternImage } from "../Engines/PatternEngine/GridBuilder.js";
import { generateFingerprint } from "../Engines/PatternEngine/fingerPrint.js";
import { createSignature } from "../Engines/SignatureEngine/createSignature.js";
import { generateFinalSticker } from "../Engines/VerificationBridge/pythonClient.js";
import crypto from "crypto"

const productId = "XAR_Test60";
const verificationToken=crypto.randomBytes(16).toString("hex");

// 1. Generate pattern
const patternPath = generatePatternImage(productId);
const finalStickerPath = patternPath.replace(".png", "_final.png");
const patternFingerprint = await generateFingerprint(patternPath);




// // 2. 🔐 CREATE SIGNATURE HERE (THIS IS THE RIGHT PLACE)
const signature = createSignature(productId, verificationToken);

// 3. Send to Python
const result = await generateFinalSticker({
  productId,
  signature,
  verificationToken,
  patternHash: patternFingerprint.hash,
  patternImagePath: patternPath,
  outputPath: finalStickerPath,
});


// 4. Generate fingerprint
const fingerprint = await generateFingerprint(finalStickerPath);

console.log("Python response:", result);
console.log("Final sticker fingerprint:", fingerprint);
