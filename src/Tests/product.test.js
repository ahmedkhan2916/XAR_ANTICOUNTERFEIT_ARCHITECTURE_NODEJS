import { loadEnvFile } from "node:process";
import mongoose from "mongoose";
import connectDB from "../Database/DB.js";
import Product from "../Database/Models/product.js";
import { productTrace } from "../Controllers/ProductController.js";

loadEnvFile(".env");

await connectDB();

const savedProduct = await productTrace();

console.log("Product found in database:", Boolean(savedProduct));

// await Product.deleteOne({ _id: savedProduct._id });
// console.log("Test product cleaned up:", savedProduct.productId);

await mongoose.disconnect();
