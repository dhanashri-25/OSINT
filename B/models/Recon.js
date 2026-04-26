import mongoose from "mongoose";

const reconSchema = new mongoose.Schema({
  target: String,
  type: String,

  // DOMAIN
  ipInfo: Object,
  subdomains: [String],
  dns: Object,
  history: Object,

  // SUPPLY
  packageInfo: Object,
  dependencies: [String],
  maintainers: [Object],
  versionInfo: Object,
  vulnerabilities: [String],

  riskInsight: String
}, { timestamps: true });

export default mongoose.model("Recon", reconSchema);