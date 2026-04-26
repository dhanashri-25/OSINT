import axios from "axios";
import dns from "dns/promises";

// ---------- DOMAIN ----------

export const getIpInfo = async (domain) => {
  try {
    const res = await axios.get(`http://ip-api.com/json/${domain}`);
    return res.data.status === "success" ? res.data : null;
  } catch {
    return null;
  }
};

import ax from "axios";

export const getSubdomains = async (domain) => {
  try {
    // PRIMARY (tumhara original — best)
    const res = await ax.get(`https://crt.sh/?q=%25.${domain}&output=json`);

    let subs = res.data.map(d => d.name_value.toLowerCase());

    // CLEAN (important 🔥)
    subs = subs
      .flatMap(s => s.split("\n")) // handle multiple entries
      .map(s => s.replace("*.", "").trim())
      .filter(s => s.endsWith(domain));

    subs = [...new Set(subs)];

    // ✅ if crt works → return
    if (subs.length > 0) return subs.slice(0, 50);

  } catch (err) {
    console.log("crt.sh failed");
  }

  // 🔥 FALLBACK (only if crt fails)
  try {
    const res2 = await ax.get(`https://api.hackertarget.com/hostsearch/?q=${domain}`);
    
    const subs2 = res2.data
      .split("\n")
      .map(line => line.split(",")[0])
      .filter(Boolean);

    return [...new Set(subs2)].slice(0, 50);

  } catch (err) {
    console.log("fallback failed");
    return [];
  }
};

export const getDns = async (domain) => {
  try {
    const [mx, txt] = await Promise.all([
      dns.resolveMx(domain),
      dns.resolveTxt(domain)
    ]);
    return {
      mx: mx.map(m => m.exchange),
      txt: txt.map(t => t.join(""))
    };
  } catch {
    return { mx: [], txt: [] };
  }
};

export const getHistory = async (domain) => {
  try {
    const res = await axios.get(`http://archive.org/wayback/available?url=${domain}`);
    const snap = res.data?.archived_snapshots?.closest;
    return snap
      ? { firstSeen: snap.timestamp.slice(0, 8), url: snap.url }
      : null;
  } catch {
    return null;
  }
};

// ---------- SUPPLY (FIXED) ----------

export const getNpmIntel = async (pkg) => {
  try {
    const res = await axios.get(`https://registry.npmjs.org/${pkg}`);
    const data = res.data;

    const latest = data["dist-tags"]?.latest;
    const latestData = data.versions?.[latest];

    return {
      packageInfo: {
        name: data.name,
        latestVersion: latest,
        created: data.time?.created,
        modified: data.time?.modified,
        license: latestData?.license || "Unknown"
      },
      dependencies: latestData?.dependencies
        ? Object.keys(latestData.dependencies)
        : [],
      maintainers: data.maintainers || [],
      versionInfo: {
        totalVersions: Object.keys(data.versions || {}).length,
        latest
      }
    };

  } catch (err) {
    console.log("NPM ERROR:", err.message);
    return null;
  }
};

// ---------- MAIN ----------

export const runAdvancedOSINT = async (query, type) => {
  let report = { target: query, type };

  if (type === "domain") {
    const [ip, subs, dnsData, history] = await Promise.all([
      getIpInfo(query),
      getSubdomains(query),
      getDns(query),
      getHistory(query)
    ]);

    report.ipInfo = ip;
    report.subdomains = subs;
    report.dns = dnsData;
    report.history = history;

    report.riskInsight =
      dnsData.txt.length === 0
        ? "No SPF → spoofing risk"
        : "Basic security OK";
  }

  if (type === "supply") {
    const npm = await getNpmIntel(query);

    if (!npm) {
      return { target: query, type, error: "Package not found" };
    }

    report.packageInfo = npm.packageInfo;
    report.dependencies = npm.dependencies;
    report.maintainers = npm.maintainers;
    report.versionInfo = npm.versionInfo;

    let risks = [];

    if (npm.maintainers.length > 2)
      risks.push("Multiple maintainers");

    if (npm.dependencies.length > 15)
      risks.push("Large dependency chain");

    if (!npm.packageInfo.license || npm.packageInfo.license === "Unknown")
      risks.push("Unknown license");

    report.vulnerabilities = risks;
    report.riskInsight = risks.length ? risks.join(" | ") : "Low risk";
  }

  return report;
};