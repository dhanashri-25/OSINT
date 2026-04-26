import { useState } from "react";
import SearchBar from "../components/SearchBar";
import { runRecon } from "../services/api";

const Home = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const handleSearch = async (q, type) => {
    setLoading(true);
    setErr("");
    setData(null);
    try {
      const res = await runRecon(q, type);
      setData(res.data);
    } catch (e) {
      console.log(e);
      setErr("Scan failed or target unreachable.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-gray-200 p-6 font-mono">
      <div className="max-w-5xl mx-auto">
        {/* HEADER */}
        <header className="text-center mb-10 mt-10">
          <h1 className="text-4xl font-bold text-green-500 tracking-widest">
            OmniRecon v2.0
          </h1>
          <p className="text-gray-400 text-sm">
            OSINT Recon + Supply Chain Intelligence
          </p>
        </header>

        <SearchBar onSearch={handleSearch} loading={loading} />

        {err && (
          <div className="bg-red-900/40 border border-red-500 p-4 mt-6 text-center">
            {err}
          </div>
        )}

        {loading && (
          <div className="text-center mt-10 text-green-400 animate-pulse">
            {">>> SCANNING TARGET..."}
          </div>
        )}

        {data && !loading && (
          <div className="mt-8 bg-gray-900 border border-gray-800 p-6 rounded-xl">
            {/* HEADER */}
            <div className="mb-6 border-b border-gray-700 pb-4">
              <h2 className="text-green-400 text-xl">Target: {data.target}</h2>
              <p className="text-gray-400 text-sm mt-2">
                {">"} {data.riskInsight}
              </p>
            </div>

            {/* ================= DOMAIN ================= */}
            {data.type === "domain" && (
              <div className="grid md:grid-cols-2 gap-6">
                {/* IP INFO */}
                <div className="bg-black p-4 border border-gray-800 rounded">
                  <h3 className="text-green-500 mb-2">Network</h3>
                  {data.ipInfo ? (
                    <>
                      <p>IP: {data.ipInfo.query}</p>
                      <p>ISP: {data.ipInfo.isp}</p>
                      <p>Org: {data.ipInfo.org}</p>
                      <p>
                        Location: {data.ipInfo.city}, {data.ipInfo.country}
                      </p>
                    </>
                  ) : (
                    <p>No IP data</p>
                  )}
                </div>

                {/* SUBDOMAINS */}
                <div className="bg-black p-4 border border-gray-800 rounded h-48 overflow-auto">
                  <h3 className="text-green-500 mb-2">Subdomains</h3>
                  {data.subdomains?.length > 0 ? (
                    data.subdomains.map((s, i) => (
                      <p key={i} className="text-xs">
                        {">>"} {s}
                      </p>
                    ))
                  ) : (
                    <p>No subdomains</p>
                  )}
                </div>

                {/* DNS */}
                <div className="bg-black p-4 border border-gray-800 rounded h-48 overflow-auto">
                  <h3 className="text-green-500 mb-2">DNS</h3>

                  <p className="text-xs text-green-700">// MX</p>
                  {data.dns?.mx?.map((m, i) => (
                    <p key={i} className="text-xs">
                      {m}
                    </p>
                  ))}

                  <p className="text-xs text-green-700 mt-2">// TXT</p>
                  {data.dns?.txt?.map((t, i) => (
                    <p key={i} className="text-xs">
                      {t}
                    </p>
                  ))}
                </div>

                {/* ARCHIVE */}
                <div className="bg-black p-4 border border-gray-800 rounded">
                  <h3 className="text-green-500 mb-2">History</h3>
                  {data.history ? (
                    <>
                      <p>First Seen: {data.history.firstSeen}</p>
                      <a
                        href={data.history.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-green-400 text-sm underline"
                      >
                        View Snapshot
                      </a>
                    </>
                  ) : (
                    <p>No history</p>
                  )}
                </div>
              </div>
            )}

            {/* ================= SUPPLY CHAIN ================= */}
            {data.type === "supply" && (
              <div className="space-y-4">
                <div className="border p-4">
                  <h3>Package</h3>
                  <p>Name: {data.packageInfo?.name || "N/A"}</p>
                  <p>Version: {data.packageInfo?.latestVersion || "N/A"}</p>
                  <p>Created: {data.packageInfo?.created || "N/A"}</p>
                </div>

                <div className="border p-4">
                  <h3>Dependencies</h3>
                  {data.dependencies?.length > 0
                    ? data.dependencies.map((d, i) => <p key={i}>{d}</p>)
                    : "None"}
                </div>

                <div className="border p-4">
                  <h3>Maintainers</h3>
                  {data.maintainers?.length > 0
                    ? data.maintainers.map((m, i) => (
                        <p key={i}>
                          {m.name} ({m.email})
                        </p>
                      ))
                    : "None"}
                </div>

                <div className="border p-4 text-red-400">
                  <h3>Risk</h3>
                  {data.vulnerabilities?.length > 0
                    ? data.vulnerabilities.map((r, i) => <p key={i}>{r}</p>)
                    : "No major risks"}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
