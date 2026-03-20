interface TopPagesTableProps {
  data: { page: string; views: number; bounceRate: string }[];
}

export default function TopPagesTable({ data }: TopPagesTableProps) {
  return (
    <div className="glass-card p-5 animate-fade-up" style={{ animationDelay: '600ms' }}>
      <h3 className="text-sm font-semibold text-foreground mb-4">Top Landing Pages</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left p-2.5 text-muted-foreground font-medium">Page</th>
              <th className="text-right p-2.5 text-muted-foreground font-medium">Views</th>
              <th className="text-right p-2.5 text-muted-foreground font-medium">Bounce Rate</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={row.page} className="border-b border-border/30 hover:bg-secondary/50 transition-colors">
                <td className="p-2.5 text-foreground font-mono">{row.page}</td>
                <td className="p-2.5 text-right text-foreground">{row.views.toLocaleString()}</td>
                <td className="p-2.5 text-right">
                  <span className={`font-medium ${parseFloat(row.bounceRate) > 60 ? 'text-destructive' : parseFloat(row.bounceRate) > 45 ? 'text-warning' : 'text-success'}`}>
                    {row.bounceRate}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
