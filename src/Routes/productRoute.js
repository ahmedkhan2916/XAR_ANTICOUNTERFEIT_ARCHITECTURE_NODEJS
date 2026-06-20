import express from "express"
import { createProduct } from "../Services/productService.js"
import { authenticate } from "../Middlewares/auth.js";



const router=express.Router();

router.post("/create",authenticate,async(req,res)=>{

try{
    const {productId}=req.body;

    // console.log("hello world");

    if(!productId)
    {
        return res.status(400).json({err:"product ID Required"})
    }

    const tenantId = req.tenant?.tenantId;

    if(!tenantId)
    {
        return res.status(402).json({message:"error tenantId not found"});
    }


       const product = await createProduct({
      productId,
      tenantId
    });

        res.json({
      status: "success",
      productId: product.productId,
      finalImage: product.finalImage
    });


}catch(err){
    console.error(err);
    res.status(500).json({ error: "Product creation failed" });
  }

})


export default router;