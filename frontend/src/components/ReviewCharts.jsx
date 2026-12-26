import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";

const COLORS = ["#6366f1", "#8b5cf6", "#3b82f6", "#06b6d4", "#f59e0b", "#ec4899", "#10b981", "#64748b"];

function Card({ title, children }) {
  return (
    <section className="min-w-0 rounded-2xl bg-white p-5 shadow-sm">
      <h3 className="mb-4 truncate font-semibold">{title}</h3>
      <div className="h-64">{children}</div>
    </section>
  );
}

const Empty = () => (
  <div className="grid h-full place-items-center text-sm text-slate-400">
    Not enough data for this chart
  </div>
);

export function BarCard({ chart }) {
  return (
    <Card title={chart?.title || "Bar chart"}>
      {chart ? (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chart.data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <Empty />
      )}
    </Card>
  );
}

export function LineCard({ chart }) {
  return (
    <Card title={chart?.title || "Line chart"}>
      {chart ? (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chart.data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <Empty />
      )}
    </Card>
  );
}

export function DonutCard({ chart }) {
  return (
    <Card title={chart?.title || "Donut chart"}>
      {chart ? (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={chart.data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
              {chart.data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <Empty />
      )}
    </Card>
  );
}