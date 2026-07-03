import ChartRenderer from "./ChartRenderer";

export default function Dashboard({ result }) {
  if (!result) return null;

  const { chart_type, x_axis, y_axis, data, sql } = result;

  return (
    <div className="space-y-4">
      {/* Chart card */}
      <div className="bg-black/40 border border-red-900/30 p-6 rounded-lg">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-semibold text-white capitalize">
              {y_axis.replace(/_/g, " ")} by {x_axis.replace(/_/g, " ")}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {chart_type === "bar" ? "Bar" : chart_type === "line" ? "Area" : "Donut"} chart
              &nbsp;·&nbsp;{data.length} data points
            </p>
          </div>
          <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider
            ${chart_type === "bar"
              ? "bg-red-500/15 text-red-400"
              : chart_type === "line"
                ? "bg-red-600/15 text-red-500"
                : "bg-red-700/15 text-red-600"
            }`}>
            {chart_type}
          </span>
        </div>
        <ChartRenderer chartType={chart_type} xAxis={x_axis} yAxis={y_axis} data={data} />
      </div>

      {/* SQL & Data panels side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Generated SQL */}
        <div className="bg-black/40 border border-red-900/30 p-5 rounded-lg">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            <h3 className="text-sm font-semibold text-gray-300">Generated SQL</h3>
          </div>
          <pre className="text-xs text-red-300/80 bg-black/30 rounded-lg p-4 overflow-x-auto
                          border border-red-900/30 font-mono leading-relaxed">
            {sql}
          </pre>
        </div>

        {/* Data table */}
        <div className="bg-black/40 border border-red-900/30 p-5 rounded-lg max-h-[400px] overflow-auto">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <h3 className="text-sm font-semibold text-gray-300">Data Table</h3>
            <span className="ml-auto text-[10px] text-gray-500 font-medium">{data.length} rows</span>
          </div>
          <table className="w-full text-xs text-left">
            <thead>
              <tr>
                {Object.keys(data[0]).map((col) => (
                  <th key={col}
                    className="px-3 py-2 font-semibold text-gray-400 uppercase tracking-wider
                               border-b border-red-900/30 sticky top-0 bg-black">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                  {Object.values(row).map((val, j) => (
                    <td key={j} className="px-3 py-2 text-gray-300 border-b border-red-900/20">
                      {typeof val === "number" ? val.toLocaleString() : val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
