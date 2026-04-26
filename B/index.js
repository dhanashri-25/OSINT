import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import reconRoutes from "./routes/reconRoutes.js"; 

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/recon", reconRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));