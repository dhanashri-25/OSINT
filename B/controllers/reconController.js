import Recon from "../models/Recon.js";
import { runAdvancedOSINT } from "../services/reconService.js";

export const executeRecon = async (req, res) => {
  try {
    const { q, type } = req.body;

    if (!q || !type) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const data = await runAdvancedOSINT(q, type);

    console.log("API RESULT:", data); // DEBUG

    res.json(data);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};