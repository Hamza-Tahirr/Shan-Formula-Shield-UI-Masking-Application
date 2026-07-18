import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function AccessLogChart({ logs }) {
  const counts = logs.reduce((acc, l) => { acc[l.role] = (acc[l.role] || 0) + 1; return acc; }, {});
  const data = Object.entries(counts).map(([role, count]) => ({
    role: role.replace(' Authorized User', '').replace(' User', ''),
    count,
  }));
  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: -15, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="role" stroke="#64748b" fontSize={10} interval={0} angle={-15} textAnchor="end" height={50} />
          <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
          <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8, fontSize: 12 }} />
          <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
