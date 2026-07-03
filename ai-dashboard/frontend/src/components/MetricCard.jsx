function formatNumber(val) {
  if (val === null || val === undefined) return "—";
  if (typeof val !== "number") return val;
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(1)}K`;
  return val.toLocaleString();
}

export default function MetricCard({ label, value, prefix = "", suffix = "" }) {
  return (
    <div className="p-4 bg-gradient-to-br from-red-900/20 to-black border border-red-900/30 rounded-lg">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">{label}</p>
      <p className="text-2xl font-bold text-white">
        {prefix}{formatNumber(value)}{suffix}
      </p>
    </div>
  );
}
