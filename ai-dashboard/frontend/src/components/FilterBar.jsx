export default function FilterBar({ filters, activeFilters, onFilterChange }) {
  if (!filters) return null;

  const handleChange = (key, value) => {
    onFilterChange({ ...activeFilters, [key]: value });
  };

  const selectClass = `bg-[#1a1a1a] border border-white/[0.08] text-gray-200 text-sm
    rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500/40
    focus:border-red-500/40 appearance-none cursor-pointer
    transition-colors hover:border-white/[0.15]`;

  const clearActive = Object.values(activeFilters).some((v) => v !== "all");

  return (
    <div className="bg-black/40 px-5 py-3 border border-red-900/30 rounded-lg flex flex-wrap items-center gap-3">
      {/* Filter icon */}
      <div className="flex items-center gap-2 text-gray-400 mr-1">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
        </svg>
        <span className="text-xs font-semibold uppercase tracking-wider">Filters</span>
      </div>

      {/* Insurer */}
      <select value={activeFilters.insurer || "all"} onChange={(e) => handleChange("insurer", e.target.value)} className={selectClass}>
        <option value="all">All Insurers</option>
        {filters.insurers?.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>

      {/* Year */}
      <select value={activeFilters.year || "all"} onChange={(e) => handleChange("year", e.target.value)} className={selectClass}>
        <option value="all">All Years</option>
        {filters.years?.map((y) => <option key={y} value={y}>{y}</option>)}
      </select>

      {/* Category */}
      <select value={activeFilters.category || "all"} onChange={(e) => handleChange("category", e.target.value)} className={selectClass}>
        <option value="all">All Categories</option>
        {filters.categories?.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>

      {/* Clear all */}
      {clearActive && (
        <button
          onClick={() => onFilterChange({ insurer: "all", year: "all", category: "all" })}
          className="ml-auto text-xs text-red-400 hover:text-red-300 transition-colors font-medium"
        >
          Clear All
        </button>
      )}
    </div>
  );
}
