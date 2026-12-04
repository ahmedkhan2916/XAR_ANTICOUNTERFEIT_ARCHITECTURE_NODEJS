import dotenv from "dotenv";
import express from "express";
import verifyRoutes from "./Routes/verifyRoutes.js";
import adminRoutes from "./Routes/adminRoute.js";
import productRoutes from "./Routes/productRoute.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use("/api/v1", verifyRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/product", productRoutes);

app.get("/",(req,res)=>{

    res.send("xar api running");

});






export default app;


