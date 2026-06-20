import Tenant from "../Database/Models/tenant.js";

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No API key provided" });
    }

    const apiKey = authHeader.split(" ")[1];

    const tenant = await Tenant.findOne({ apiKey });

    if (!tenant) {
      return res.status(403).json({ error: "Invalid API key" });
    }

    if (tenant.status !== "active") {
      return res.status(403).json({ error: "Tenant inactive" });
    }

    // attach tenant to request
    req.tenant = tenant;

    next();
  } catch (err) {
    res.status(500).json({ error: "Auth error" });
  }
}