interface ConversionGaugeProps {
  rate: number;
  target: number;
}

export default function ConversionGauge({ rate, target }: ConversionGaugeProps) {
  const percentage = Math.min((rate / (target * 2)) * 100, 100);
  const angle = (percentage / 100) * 180;
  const isAboveTarget = rate >= target;

  return (
    <div className="glass-card p-5 animate-fade-up flex flex-col items-center" style={{ animationDelay: '800ms' }}>
      <h3 className="text-sm font-semibold text-foreground mb-4 self-start">Conversion Rate Gauge</h3>
      <div className="relative w-48 h-28 mb-2">
        <svg viewBox="0 0 200 110" className="w-full h-full">
          {/* Background arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="hsl(217, 33%, 22%)"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Value arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke={isAboveTarget ? 'hsl(163, 72%, 44%)' : 'hsl(38, 92%, 50%)'}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${(angle / 180) * 251.2} 251.2`}
            className="transition-all duration-1000"
          />
          {/* Target marker */}
          <line
            x1="100"
            y1="20"
            x2="100"
            y2="32"
            stroke="hsl(215, 20%, 55%)"
            strokeWidth="2"
            transform={`rotate(${(target / (target * 2)) * 180}, 100, 100)`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-0">
          <span className={`text-3xl font-bold ${isAboveTarget ? 'text-success' : 'text-warning'}`}>
            {rate.toFixed(2)}%
          </span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Target: {target}% • {isAboveTarget ? '✅ Above target' : '⚠️ Below target'}</p>
    </div>
  );
}
