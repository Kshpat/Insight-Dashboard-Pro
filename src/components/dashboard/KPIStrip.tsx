import { TrendingUp, TrendingDown, Activity, Clock, Target, Zap } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string;
  subtitle: string;
  trend?: number;
  icon: React.ReactNode;
  delay?: number;
}

function KPICard({ title, value, subtitle, trend, icon, delay = 0 }: KPICardProps) {
  return (
    <div
      className="glass-card p-5 glow-primary animate-fade-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">{title}</span>
        <div className="text-primary">{icon}</div>
      </div>
      <div className="text-2xl lg:text-3xl font-bold text-foreground animate-count-up">{value}</div>
      <div className="flex items-center gap-1 mt-1">
        {trend !== undefined && (
          <span className={`flex items-center text-xs font-medium ${trend >= 0 ? 'text-success' : 'text-destructive'}`}>
            {trend >= 0 ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
            {Math.abs(trend).toFixed(1)}%
          </span>
        )}
        <span className="text-muted-foreground text-xs">{subtitle}</span>
      </div>
    </div>
  );
}

interface KPIStripProps {
  totalSessions: number;
  bounceRate: number;
  avgDuration: number;
  conversionRate: number;
  topSource: string;
  sessionsTrend?: number;
  bounceTrend?: number;
  durationTrend?: number;
  conversionTrend?: number;
}

export default function KPIStrip({
  totalSessions, bounceRate, avgDuration, conversionRate, topSource,
  sessionsTrend, bounceTrend, durationTrend, conversionTrend,
}: KPIStripProps) {
  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}m ${s}s`;
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      <KPICard
        title="Total Sessions"
        value={totalSessions.toLocaleString()}
        subtitle="vs last period"
        trend={sessionsTrend}
        icon={<Activity className="w-5 h-5" />}
        delay={0}
      />
      <KPICard
        title="Bounce Rate"
        value={`${bounceRate.toFixed(1)}%`}
        subtitle="vs last period"
        trend={bounceTrend}
        icon={<Zap className="w-5 h-5" />}
        delay={100}
      />
      <KPICard
        title="Avg Duration"
        value={formatDuration(avgDuration)}
        subtitle="per session"
        trend={durationTrend}
        icon={<Clock className="w-5 h-5" />}
        delay={200}
      />
      <KPICard
        title="Conversion Rate"
        value={`${conversionRate.toFixed(2)}%`}
        subtitle="vs 2% target"
        trend={conversionTrend}
        icon={<Target className="w-5 h-5" />}
        delay={300}
      />
      <KPICard
        title="Top Source"
        value={topSource}
        subtitle="highest traffic"
        icon={<TrendingUp className="w-5 h-5" />}
        delay={400}
      />
    </div>
  );
}
