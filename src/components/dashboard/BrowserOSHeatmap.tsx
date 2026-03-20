interface HeatmapProps {
  browsers: string[];
  oses: string[];
  data: Record<string, Record<string, number>>;
}

export default function BrowserOSHeatmap({ browsers, oses, data }: HeatmapProps) {
  const maxVal = Math.max(
    ...browsers.flatMap(b => oses.map(o => data[b]?.[o] || 0))
  );

  const getOpacity = (val: number) => Math.max(0.08, val / maxVal);
  const getColor = (val: number) => {
    if (val === 0) return 'transparent';
    return `hsla(199, 89%, 48%, ${getOpacity(val)})`;
  };

  return (
    <div className="glass-card p-5 animate-fade-up" style={{ animationDelay: '500ms' }}>
      <h3 className="text-sm font-semibold text-foreground mb-4">Browser × OS Heatmap</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr>
              <th className="text-left p-2 text-muted-foreground font-medium">Browser</th>
              {oses.map(os => (
                <th key={os} className="p-2 text-muted-foreground font-medium text-center">{os}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {browsers.map(browser => (
              <tr key={browser}>
                <td className="p-2 text-foreground font-medium">{browser}</td>
                {oses.map(os => {
                  const val = data[browser]?.[os] || 0;
                  return (
                    <td key={os} className="p-1.5 text-center">
                      <div
                        className="rounded-md py-2 text-foreground font-medium transition-all hover:scale-105"
                        style={{ backgroundColor: getColor(val) }}
                        title={`${browser} + ${os}: ${val.toLocaleString()}`}
                      >
                        {val > 0 ? val.toLocaleString() : '—'}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
