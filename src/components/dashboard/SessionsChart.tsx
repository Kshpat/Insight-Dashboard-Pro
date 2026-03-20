import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface SessionsChartProps {
  data: { date?: string; time?: string; sessions: number; forecast?: number }[];
  mode: "live" | "historic";
}

export default function SessionsChart({ data, mode }: SessionsChartProps) {
  const formatDate = (d: string) => {
    const date = new Date(d);
    return `${date.getDate()}/${date.getMonth() + 1}`;
  };

  const xKey = mode === "live" ? "time" : "date";
  const title = mode === "live" ? "Live Sessions Today" : "Sessions Over Time";

  return (
    <div className="glass-card p-5 animate-fade-up" style={{ animationDelay: '200ms' }}>
      <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
        {title}
        {mode === "live" && (
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
        )}
      </h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="sessionsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(199, 89%, 48%)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="hsl(199, 89%, 48%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(163, 72%, 44%)" stopOpacity={0.2} />
                <stop offset="100%" stopColor="hsl(163, 72%, 44%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 22%)" />
            <XAxis
              dataKey={xKey}
              tickFormatter={mode === "historic" ? formatDate : undefined}
              tick={{ fill: 'hsl(215, 20%, 55%)', fontSize: 11 }}
              axisLine={false}
            />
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
            <Area
              type="monotone"
              dataKey="sessions"
              stroke={mode === "live" ? "hsl(163, 72%, 44%)" : "hsl(199, 89%, 48%)"}
              fill="url(#sessionsGrad)"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
            {mode === "historic" && (
              <Area type="monotone" dataKey="forecast" stroke="hsl(163, 72%, 44%)" fill="url(#forecastGrad)" strokeWidth={2} strokeDasharray="5 5" dot={false} />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
        {mode === "live" ? (
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-accent inline-block rounded" /> Real-time (5s refresh)</span>
        ) : (
          <>
            <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-primary inline-block rounded" /> Actual</span>
            <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-accent inline-block rounded border-dashed" /> 7-Day Forecast</span>
          </>
        )}
      </div>
    </div>
  );
}
