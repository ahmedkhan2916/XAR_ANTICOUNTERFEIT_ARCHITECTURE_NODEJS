import Product from "../Database/Models/product.js";
import { generatePatternImage } from "../Engines/PatternEngine/GridBuilder.js";
import { generateFingerprint } from "../Engines/PatternEngine/fingerPrint.js";
import { createSignature } from "../Engines/SignatureEngine/createSignature.js";
import { generateFinalSticker } from "../Engines/VerificationBridge/pythonClient.js";
import crypto from "crypto";

export async function createProduct({ productId, tenantId }) {
  // 1. Generate pattern
  const patternPath = await generatePatternImage(productId);

  console.log("here pattern path",patternPath)

  // 2. Pattern hash for Python sticker payload
  const patternFingerprint = await generateFingerprint(patternPath);
  const patternHash = patternFingerprint.hash;

  // 3. Signature payload for final sticker
  const verificationToken = crypto.randomBytes(16).toString("hex");
  const signature = createSignature(productId, verificationToken);

  // 4. Python QR generation
  const finalImagePath = `outputs/${productId}_final.png`;

  await generateFinalSticker({
  productId,
  signature,
  verificationToken,
  patternHash,
  patternImagePath: patternPath,
  outputPath: finalImagePath
});

  // 5. Fingerprint final sticker
  const fingerprint = await generateFingerprint(finalImagePath);

  console.log("fingerprint coming here",fingerprint);

  // 6. Save to DB
  const product = await Product.create({
    productId,
    tenantId,
 fingerprint: {
   cells: fingerprint.cells,
   texture: fingerprint.texture,
   entropy: fingerprint.entropy,
   variance: fingerprint.variance
},
    signature,
    patternHash: fingerprint.hash,
    patternImage: patternPath,
    finalImage: finalImagePath
  });

  return product;

  
}
