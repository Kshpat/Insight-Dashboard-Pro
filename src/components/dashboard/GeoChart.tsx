import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface GeoChartProps {
  data: { country: string; sessions: number }[];
}

export default function GeoChart({ data }: GeoChartProps) {
  return (
    <div className="glass-card p-5 animate-fade-up" style={{ animationDelay: '700ms' }}>
      <h3 className="text-sm font-semibold text-foreground mb-4">Geographic Distribution</h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 10, left: 60, bottom: 0 }}>
            <XAxis type="number" tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 11 }} axisLine={false} />
            <YAxis dataKey="country" type="category" tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 11 }} axisLine={false} width={55} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(217, 33%, 17%)',
                border: '1px solid hsl(217, 33%, 22%)',
                borderRadius: '8px',
                color: 'hsl(210, 40%, 98%)',
                fontSize: 12,
              }}
            />
            <Bar dataKey="sessions" radius={[0, 6, 6, 0]}>
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.country === 'India' ? 'hsl(199, 89%, 48%)' : 'hsl(199, 89%, 48%, 0.4)'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
