import mongoose, { Schema } from "mongoose";


const tenantSchema=new mongoose.Schema({

    name:{type:String,required:true},

    tenantId:{type:String,required:true,unique:true},

    apiKey:{type:String,unique:true,required:true},

    apiSecret:{type:String,required:true},

    status:{type:String,default:"active"},

},{timestamps:true});


export default mongoose.model("Tenant", tenantSchema);