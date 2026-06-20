import axios from "axios";
import path from "path";

const PYTHON_API_BASE_URL = "http://localhost:8000";


export async function normalizeSticker()
{

try{

  const resp = await axios.post(`${PYTHON_API_BASE_URL}/normalize-qr`,{patternImagePath});

  return resp.data;



}


catch(err)
{

  console.log("Something error in normalizing the sticker",err);

}





}

export async function generateFinalSticker({
  productId,
  signature,
  verificationToken,
  patternHash,
  patternImagePath,
  outputPath,
}) {
  try {

    const response = await axios.post(`${PYTHON_API_BASE_URL}/generate-qr`, {
      product_id: productId,
      signature,
      verificationToken,
      pattern_hash: patternHash,
      pattern_image_path: path.resolve(patternImagePath),
      output_path: path.resolve(outputPath),
    });

    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(
        `Python QR API failed with ${error.response.status}: ${JSON.stringify(error.response.data)}`
      );
    }

    throw new Error(`Python QR API is not reachable: ${error.message}`);
  }
}
