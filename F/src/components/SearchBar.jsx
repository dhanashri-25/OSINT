import { useState } from "react";

const SearchBar = ({ onSearch, loading }) => {
  const [q, setQ] = useState("");
  const [typ, setTyp] = useState("domain");

  const submit = (e) => {
    e.preventDefault();
    if (q.trim()) onSearch(q, typ);
  };

  return (
    <form onSubmit={submit} className="flex gap-3 max-w-3xl mx-auto mb-8">
      <select
        className="bg-gray-900 border border-green-500/30 text-green-400 p-3 rounded-lg outline-none cursor-pointer"
        value={typ}
        onChange={(e) => setTyp(e.target.value)}
        disabled={loading}
      >
        <option value="domain">Domain (Company)</option>
        <option value="supply">Supply Chain (NPM)</option>
      </select>

      <input
        className="flex-1 bg-gray-900 border border-gray-700 text-gray-100 p-3 rounded-lg focus:border-green-500 outline-none transition-all"
        placeholder={typ === "domain" ? "e.g., zomato.com" : "e.g., torvalds"}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        disabled={loading}
      />

      <button
        disabled={loading}
        className="bg-green-600 hover:bg-green-500 text-black font-bold px-6 py-3 rounded-lg transition-all disabled:opacity-50"
      >
        {loading ? "SCANNING..." : "INITIATE"}
      </button>
    </form>
  );
};

export default SearchBar;
