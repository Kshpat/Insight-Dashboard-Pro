import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type DateRange } from "@/data/analyticsData";
import { Radio, History } from "lucide-react";

export type DashboardMode = "live" | "historic";

interface FiltersBarProps {
  mode: DashboardMode;
  onModeChange: (m: DashboardMode) => void;
  dateRange: DateRange;
  onDateRangeChange: (v: DateRange) => void;
  deviceFilter: string;
  onDeviceFilterChange: (v: string) => void;
  sourceFilter: string;
  onSourceFilterChange: (v: string) => void;
}

export default function FiltersBar({
  mode, onModeChange,
  dateRange, onDateRangeChange,
  deviceFilter, onDeviceFilterChange,
  sourceFilter, onSourceFilterChange,
}: FiltersBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Live / Historic toggle */}
      <div className="flex items-center gap-0 rounded-lg border border-border overflow-hidden">
        <button
          onClick={() => onModeChange("live")}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-all ${
            mode === "live"
              ? "bg-emerald-500/20 text-emerald-400 border-r border-border"
              : "bg-secondary text-muted-foreground hover:text-foreground border-r border-border"
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          Live
        </button>
        <button
          onClick={() => onModeChange("historic")}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-all ${
            mode === "historic"
              ? "bg-primary/20 text-primary"
              : "bg-secondary text-muted-foreground hover:text-foreground"
          }`}
        >
          <History className="w-3.5 h-3.5" />
          Historic
        </button>
      </div>

      {/* Date range buttons — only visible in historic mode */}
      {mode === "historic" && (
        <div className="flex items-center gap-1.5">
          {(['7D', '30D', '90D'] as DateRange[]).map(r => (
            <button
              key={r}
              onClick={() => onDateRangeChange(r)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                dateRange === r
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      )}

      <Select value={deviceFilter} onValueChange={onDeviceFilterChange}>
        <SelectTrigger className="w-[140px] h-8 text-xs bg-secondary border-border">
          <SelectValue placeholder="Device" />
        </SelectTrigger>
        <SelectContent className="bg-card border-border">
          <SelectItem value="all">All Devices</SelectItem>
          <SelectItem value="desktop">Desktop</SelectItem>
          <SelectItem value="mobile">Mobile</SelectItem>
          <SelectItem value="tablet">Tablet</SelectItem>
        </SelectContent>
      </Select>

      <Select value={sourceFilter} onValueChange={onSourceFilterChange}>
        <SelectTrigger className="w-[140px] h-8 text-xs bg-secondary border-border">
          <SelectValue placeholder="Source" />
        </SelectTrigger>
        <SelectContent className="bg-card border-border">
          <SelectItem value="all">All Sources</SelectItem>
          <SelectItem value="organic">Organic</SelectItem>
          <SelectItem value="cpc">CPC</SelectItem>
          <SelectItem value="social">Social</SelectItem>
          <SelectItem value="referral">Referral</SelectItem>
          <SelectItem value="(none)">Direct</SelectItem>
          <SelectItem value="email">Email</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
