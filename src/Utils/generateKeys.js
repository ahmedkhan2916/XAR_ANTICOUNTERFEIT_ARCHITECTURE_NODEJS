import crypto from "crypto";


export function generateTenantKeys(){

    const apiKey="xar_" + crypto.randomBytes(16).toString("hex");

    const apiSecret=crypto.randomBytes(32).toString("hex");

    return {apiKey,apiSecret};
}