import express from "express";
import { executeRecon } from "../controllers/reconController.js";

const router = express.Router();

router.post("/", executeRecon);

export default router;