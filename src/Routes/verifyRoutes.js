import { upload } from "../Middlewares/upload.js";
import { authenticate } from "../Middlewares/auth.js";
import Product from "../Database/Models/product.js";
import { generateFingerprint } from "../Engines/PatternEngine/fingerPrint.js";
import { verifyPattern } from "../Engines/VerificationBridge/comparator.js";
import express from "express";

const router = express.Router();


router.post("/verify",authenticate,upload.single("image"),async(req,res)=>{


    try{


        const tenantId= req.tenant.tenantId;

        const {productId} = req.body;
       
        if(!productId)
        {

        return res.status(400).json({error:"ProductId Required"});

        }

        const product=await Product.findOne({

            productId,
            tenantId,


        });

        if(!product)
        {
           return  res.status(404).json({status:"NOT_FOUND",message:"Product not found"});

        }

        const scanned = await generateFingerprint(req.file.path);

        const result = verifyPattern(product.fingerprint,scanned);

        product.scans.push({

        result: result.status,
        score: result.score || 0

        })

        await product.save();

        return res.json({productId,result});


    }catch(err){


        console.error(err);
        res.status(500).json({
            error:"verification failed"
        });


    }

})



export default router;