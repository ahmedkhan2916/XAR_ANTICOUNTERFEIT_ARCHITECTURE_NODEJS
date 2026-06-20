import {
  generateEntropyMap
} from "./entropyMap.js";

import {
  compareEntropyMaps
} from "./compareEntropyMaps.js";

import {
  analyzeMicroTexture
} from "./microTextureEngine.js";


export async function buildPrintFingerprint(
  originalMap,
  scannedMap
) 
{

  const originalEntropy =
    await generateEntropyMap(originalMap);

  const scannedEntropy =
    await generateEntropyMap(scannedMap);

  const entropyResult =
    compareEntropyMaps(
      originalEntropy,
      scannedEntropy
    );

  const textureResult =
    await analyzeMicroTexture(
      scannedMap
    );

  const fingerprint = {

    verdict:
      entropyResult.verdict,

    entropyAverage:
      entropyResult.averageDifference,

    survivalRate:
      entropyResult.survivalRate,

    collapseRate:
      entropyResult.collapseRate,

    survivingRegions:
      entropyResult.survivingRegions,

    collapsedRegions:
      entropyResult.collapsedRegions,

    edgeEnergy:
      textureResult.averageEdgeEnergy,

    variance:
      textureResult.averageVariance
  };

  return fingerprint;
}