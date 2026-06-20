import crypto from "crypto";

// 🔐 Keep this secret (later move to .env)
const SECRET_KEY = "AHMED_ENGINEERING_009";

/**
 * Create signature
 */
export function createSignature(productId, patternHash) {
  const data = `${productId}|${patternHash}`;

  const signature = crypto
    .createHmac("sha256", SECRET_KEY)
    .update(data)
    .digest("hex");

  return signature;
}

/**
 * Verify signature
 */
export function verifySignature(productId, patternHash, signature) {
  const expected = createSignature(productId, patternHash);

  return expected === signature;
}