import {
  BarChart, Bar,
  LineChart, Line,
  PieChart, Pie, Cell,
  AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

const COLORS = [
  "#dc2626", "#ef4444", "#f87171", "#fca5a5",
  "#b91c1c", "#991b1b", "#7f1d1d", "#450a0a",
];

const AXIS_STYLE = { fontSize: 11, fill: "#fca5a5" };
const GRID_COLOR = "rgba(252,165,165,0.08)";

const tooltipStyle = {
  backgroundColor: "#1a1a1a",
  border: "1px solid rgba(220,38,38,0.3)",
  borderRadius: "0.75rem",
  fontSize: "0.8125rem",
  color: "#fca5a5",
  boxShadow: "0 8px 32px rgba(220,38,38,0.2)",
};

const MARGIN = { top: 8, right: 24, left: 4, bottom: 4 };

export default function ChartRenderer({ chartType, xAxis, yAxis, data }) {
  if (!data || data.length === 0) return null;

  // --------------- BAR CHART ---------------
  if (chartType === "bar") {
    return (
      <ResponsiveContainer width="100%" height={370}>
        <BarChart data={data} margin={MARGIN}>
          <defs>
            <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#dc2626" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#b91c1c" stopOpacity={0.6} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={GRID_COLOR} vertical={false} />
          <XAxis dataKey={xAxis} tick={AXIS_STYLE} axisLine={false} tickLine={false} />
          <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
          <Legend wrapperStyle={{ fontSize: 12, color: "#fca5a5" }} />
          <Bar dataKey={yAxis} fill="url(#barGrad)" radius={[6, 6, 0, 0]} maxBarSize={56} />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  // --------------- LINE CHART ---------------
  if (chartType === "line") {
    return (
      <ResponsiveContainer width="100%" height={370}>
        <AreaChart data={data} margin={MARGIN}>
          <defs>
            <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#dc2626" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#dc2626" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={GRID_COLOR} vertical={false} />
          <XAxis dataKey={xAxis} tick={AXIS_STYLE} axisLine={false} tickLine={false} />
          <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: 12, color: "#fca5a5" }} />
          <Area
            type="monotone"
            dataKey={yAxis}
            stroke="#dc2626"
            strokeWidth={2.5}
            fill="url(#lineGrad)"
            dot={{ r: 3, fill: "#dc2626", strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "#fca5a5", stroke: "#dc2626", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  // --------------- PIE CHART ---------------
  if (chartType === "pie") {
    return (
      <ResponsiveContainer width="100%" height={370}>
        <PieChart>
          <Pie
            data={data}
            dataKey={yAxis}
            nameKey={xAxis}
            cx="50%"
            cy="50%"
            outerRadius={130}
            innerRadius={60}
            paddingAngle={3}
            cornerRadius={4}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            labelLine={{ stroke: "#fca5a5" }}
          >
            {data.map((_, idx) => (
              <Cell key={idx} fill={COLORS[idx % COLORS.length]} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: 12, color: "#fca5a5" }} />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  return <p className="text-gray-500">Unsupported chart type: {chartType}</p>;
}
