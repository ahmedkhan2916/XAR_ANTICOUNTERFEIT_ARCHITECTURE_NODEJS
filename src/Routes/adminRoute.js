import express from "express";
import Tenant from "../Database/Models/tenant.js";
import { generateTenantKeys } from "../Utils/generateKeys.js";
// import tenant from "../Database/Models/tenant.js";


const router=express.Router();

router.post("/create-tenant",async(req,res)=>{

const {name}=req.body;

const tenantId="TENANT_" + Date.now();

const {apiKey,apiSecret}=generateTenantKeys();

const tenant=await Tenant.create({

    name,
    tenantId,
    apiKey,apiSecret




});


return res.json({tenantId,apiKey,apiSecret});

})



export default router;