import axios from "axios";

// const API_URL = "http://localhost:5000/api/recon";
const API_URL = "https://osint-backend-qwuo.onrender.com/api/recon";

export const runRecon = async (q, typ) => {
  return await axios.post(API_URL, { q, type: typ });
};