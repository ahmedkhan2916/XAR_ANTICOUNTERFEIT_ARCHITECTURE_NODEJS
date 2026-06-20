import crypto from 'crypto';


/**
 * Generate deterministic random number (0–1)
 */
 function SeededRandom(seed) {

     const hash = crypto.createHash("sha256").update(seed).digest("hex");
      const num = parseInt(hash.substring(0, 8), 16);
        return num / 0xffffffff;

 }

/**
 * Generate micro variation for a single square
 */

 export function generateMicroVariation(productID,x,y)
 {

    const baseSeed=`${productID}_${x}_${y}`;

    const dot_Seed=SeededRandom(baseSeed + "_dot");
    const shift_Seed=SeededRandom(baseSeed + "_shift");
    const line_Seed=SeededRandom(baseSeed+"_line")
    const noise_Seed=SeededRandom(baseSeed+"_noise");



    return{

      dotSize:2*dot_Seed*3,
       shiftX: (shift_Seed - 0.5) * 2,
    shiftY: (noise_Seed - 0.5) * 2,
    angle: line_Seed * 180,
    density: Math.floor(3 + dot_Seed * 5),
    patternType: Math.floor(dot_Seed * 4),





    }
    

 }