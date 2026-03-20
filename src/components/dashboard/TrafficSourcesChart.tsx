import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const COLORS = [
  'hsl(199, 89%, 48%)',
  'hsl(163, 72%, 44%)',
  'hsl(280, 65%, 60%)',
  'hsl(38, 92%, 50%)',
  'hsl(0, 72%, 51%)',
  'hsl(199, 89%, 68%)',
];

interface TrafficSourcesChartProps {
  data: { source: string; count: number }[];
}

export default function TrafficSourcesChart({ data }: TrafficSourcesChartProps) {
  return (
    <div className="glass-card p-5 animate-fade-up" style={{ animationDelay: '300ms' }}>
      <h3 className="text-sm font-semibold text-foreground mb-4">Traffic Sources</h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 22%)" />
            <XAxis dataKey="source" tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 11 }} axisLine={false} />
            <YAxis tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 11 }} axisLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(217, 33%, 17%)',
                border: '1px solid hsl(217, 33%, 22%)',
                borderRadius: '8px',
                color: 'hsl(210, 40%, 98%)',
                fontSize: 12,
              }}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {data.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
