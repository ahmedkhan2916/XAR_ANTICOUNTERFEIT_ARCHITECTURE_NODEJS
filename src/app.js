import { loadEnvFile } from "node:process";
import connectDB from "./Database/DB.js";
import express from "express";
import verifyRoutes from "./routes/verifyRoutes.js";
import adminRoutes from "./Routes/adminRoute.js"
import productRoutes from "./Routes/productRoute.js";


try {
  loadEnvFile(".env");
} catch {
  console.warn("No .env file found. Using existing environment variables.");
}
const app=express();

app.use(express.json());
app.use("/api/v1", verifyRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/product", productRoutes);

app.get("/",(req,res)=>{

    res.send("xar api running");

});






export default app;


