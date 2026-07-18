import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';

export default function ProcurementStatusChart({ docs }) {
  const counts = docs.reduce((acc, d) => {
    acc[d.portalStatus] = (acc[d.portalStatus] || 0) + 1;
    return acc;
  }, {});
  const data = Object.entries(counts).map(([status, count]) => ({ status, count }));
  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: -15, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="status" stroke="#64748b" fontSize={10} interval={0} angle={-12} textAnchor="end" height={60} />
          <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
          <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8, fontSize: 12 }} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="count" name="Procurement docs" fill="#10b981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
