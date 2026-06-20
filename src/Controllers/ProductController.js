import Product from "../Database/Models/product.js";

export async function createProduct(productData) {
    
  return Product.create(productData);

}

export async function findProductById(productId, tenantId) {

  return Product.findOne({ productId, tenantId, isDeleted: false });

}

export async function productTrace(productData = {}) {

  const productId = productData.productId ?? `XAR_TEST_${Date.now()}`;
  const tenantId = productData.tenantId ?? "TENANT_XARENA";

  const product = await createProduct({
    productId,
    tenantId,
    signature: productData.signature ?? `signature_${productId}`,
    patternHash: productData.patternHash ?? `hash_${productId}`,
    fingerprint: productData.fingerprint ?? {
      cells: [1, 2, 3],
      texture: [0.2, 0.3],
      entropy: 2.1,
      variance: 1.0,
    },
  });

  const savedProduct = await findProductById(product.productId, product.tenantId);

  console.log("Saved product:", savedProduct.productId);
  return savedProduct;
  
}
