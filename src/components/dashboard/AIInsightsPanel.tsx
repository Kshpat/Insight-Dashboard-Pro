import { Brain, AlertTriangle, CheckCircle, TrendingUp, Smartphone, Calendar, Zap } from "lucide-react";

interface AIInsightsPanelProps {
  bounceRate: number;
  conversionRate: number;
  totalSessions: number;
  topSource: string;
}

export default function AIInsightsPanel({ bounceRate, conversionRate, totalSessions, topSource }: AIInsightsPanelProps) {
  const insights = [
    {
      icon: <CheckCircle className="w-4 h-4 text-success" />,
      text: `Top converting source: ${topSource} (${(conversionRate * 1.4).toFixed(1)}%)`,
    },
    {
      icon: <Smartphone className="w-4 h-4 text-primary" />,
      text: `Mobile sessions: 62% but highest bounce (68%)`,
    },
    {
      icon: <Calendar className="w-4 h-4 text-chart-3" />,
      text: `Peak days: Saturday evenings (IST 6-10 PM)`,
    },
    {
      icon: <TrendingUp className="w-4 h-4 text-accent" />,
      text: `7-day forecast: Expected ${Math.round(totalSessions * 0.12).toLocaleString()} sessions`,
    },
  ];

  const alerts = [];
  if (bounceRate > 65) alerts.push({ type: 'error' as const, text: 'High bounce rate detected — optimize mobile UX' });
  if (conversionRate < 1.5) alerts.push({ type: 'warning' as const, text: 'Low conversion rate — review funnel drop-off' });
  if (totalSessions > 30000) alerts.push({ type: 'success' as const, text: 'Traffic surge detected — capitalize on momentum!' });

  return (
    <div className="glass-card p-5 animate-fade-up" style={{ animationDelay: '350ms' }}>
      <div className="flex items-center gap-2 mb-4">
        <Brain className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">AI Insights</h3>
      </div>

      <div className="space-y-3 mb-4">
        {insights.map((insight, i) => (
          <div key={i} className="flex items-start gap-2.5">
            {insight.icon}
            <span className="text-xs text-foreground/90 leading-relaxed">{insight.text}</span>
          </div>
        ))}
      </div>

      {alerts.length > 0 && (
        <div className="space-y-2 pt-3 border-t border-border/50">
          {alerts.map((alert, i) => (
            <div
              key={i}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
                alert.type === 'error' ? 'bg-destructive/15 text-destructive' :
                alert.type === 'warning' ? 'bg-warning/15 text-warning' :
                'bg-success/15 text-success'
              }`}
            >
              {alert.type === 'error' ? <AlertTriangle className="w-3.5 h-3.5" /> :
               alert.type === 'warning' ? <Zap className="w-3.5 h-3.5" /> :
               <TrendingUp className="w-3.5 h-3.5" />}
              {alert.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
