import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const COLORS = [
  'hsl(199, 89%, 48%)',
  'hsl(163, 72%, 44%)',
  'hsl(280, 65%, 60%)',
];

interface DevicePieChartProps {
  data: { name: string; value: number }[];
}

export default function DevicePieChart({ data }: DevicePieChartProps) {
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="glass-card p-5 animate-fade-up" style={{ animationDelay: '400ms' }}>
      <h3 className="text-sm font-semibold text-foreground mb-4">Device Distribution</h3>
      <div className="h-[280px] flex items-center">
        <ResponsiveContainer width="60%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={90}
              paddingAngle={4}
              dataKey="value"
              stroke="none"
            >
              {data.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(217, 33%, 17%)',
                border: '1px solid hsl(217, 33%, 22%)',
                borderRadius: '8px',
                color: 'hsl(210, 40%, 98%)',
                fontSize: 12,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex flex-col gap-3">
          {data.map((d, i) => (
            <div key={d.name} className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
              <div>
                <div className="text-xs font-medium text-foreground">{d.name}</div>
                <div className="text-xs text-muted-foreground">{((d.value / total) * 100).toFixed(1)}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
