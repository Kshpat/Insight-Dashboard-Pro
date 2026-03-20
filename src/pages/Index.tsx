import { useState, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Database, Download, AlertCircle } from "lucide-react";
import { fetchHistoricData, fetchLiveData } from "@/lib/api";
import {
  filterData,
  getKPIs,
  getSessionsByDate,
  getSessionsByTime,
  getTrafficSources,
  getDeviceDistribution,
  getBrowserOSHeatmap,
  getTopCountries,
  getTopPages,
  generateForecast,
  type DateRange,
} from "@/data/analyticsData";
import KPIStrip from "@/components/dashboard/KPIStrip";
import FiltersBar, { type DashboardMode } from "@/components/dashboard/FiltersBar";
import SessionsChart from "@/components/dashboard/SessionsChart";
import TrafficSourcesChart from "@/components/dashboard/TrafficSourcesChart";
import DevicePieChart from "@/components/dashboard/DevicePieChart";
import BrowserOSHeatmap from "@/components/dashboard/BrowserOSHeatmap";
import TopPagesTable from "@/components/dashboard/TopPagesTable";
import GeoChart from "@/components/dashboard/GeoChart";
import ConversionGauge from "@/components/dashboard/ConversionGauge";
import AIInsightsPanel from "@/components/dashboard/AIInsightsPanel";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const Index = () => {
  const [mode, setMode] = useState<DashboardMode>("live");
  const [dateRange, setDateRange] = useState<DateRange>("30D");
  const [deviceFilter, setDeviceFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");

  // Store previous KPIs for trend calculation
  const prevKPIsRef = useRef<{ totalSessions: number; bounceRate: number; avgDuration: number; conversionRate: number } | null>(null);

  // ── Historic data (loaded once, no polling) ─────────────────
  const {
    data: historicDataset = [],
    isLoading: historicLoading,
    isError: historicError,
    error: historicErr,
  } = useQuery({
    queryKey: ["historicData"],
    queryFn: fetchHistoricData,
  });

  // ── Live data (polls every 5s, only when in live mode) ──────
  const {
    data: liveDataset = [],
    isLoading: liveLoading,
    isError: liveError,
    error: liveErr,
  } = useQuery({
    queryKey: ["liveData"],
    queryFn: fetchLiveData,
    refetchInterval: mode === "live" ? 5000 : false,
    enabled: mode === "live",
  });

  const isLoading = mode === "live" ? liveLoading : historicLoading;
  const isError = mode === "live" ? liveError : historicError;
  const error = mode === "live" ? liveErr : historicErr;

  // ── Active data pipeline ────────────────────────────────────
  const activeData = mode === "live" ? liveDataset : historicDataset;

  const filteredData = useMemo(() => {
    if (activeData.length === 0) return [];
    if (mode === "live") return activeData; // live data is already "today"
    return filterData(activeData, dateRange, deviceFilter, sourceFilter);
  }, [activeData, mode, dateRange, deviceFilter, sourceFilter]);

  // Filter live data by device/source if set
  const displayData = useMemo(() => {
    if (mode !== "live") return filteredData;
    return filteredData.filter(r => {
      if (deviceFilter && deviceFilter !== "all" && r.device_deviceCategory !== deviceFilter) return false;
      if (sourceFilter && sourceFilter !== "all" && r.trafficSource_medium !== sourceFilter) return false;
      return true;
    });
  }, [filteredData, mode, deviceFilter, sourceFilter]);

  const hasData = displayData.length > 0;

  const kpis = useMemo(
    () => hasData ? getKPIs(displayData) : { totalSessions: 0, bounceRate: 0, avgDuration: 0, conversionRate: 0, topSource: "N/A", topSourceCount: 0 },
    [displayData, hasData]
  );

  // Compute real trends by comparing with previous snapshot
  const trends = useMemo(() => {
    const prev = prevKPIsRef.current;
    if (!prev || prev.totalSessions === 0) {
      prevKPIsRef.current = { totalSessions: kpis.totalSessions, bounceRate: kpis.bounceRate, avgDuration: kpis.avgDuration, conversionRate: kpis.conversionRate };
      return { sessions: 0, bounce: 0, duration: 0, conversion: 0 };
    }
    const sessionsTrend = ((kpis.totalSessions - prev.totalSessions) / prev.totalSessions) * 100;
    const bounceTrend = kpis.bounceRate - prev.bounceRate; // absolute diff in percentage points
    const durationTrend = ((kpis.avgDuration - prev.avgDuration) / prev.avgDuration) * 100;
    const conversionTrend = kpis.conversionRate - prev.conversionRate;
    // Update ref for next cycle
    prevKPIsRef.current = { totalSessions: kpis.totalSessions, bounceRate: kpis.bounceRate, avgDuration: kpis.avgDuration, conversionRate: kpis.conversionRate };
    return { sessions: sessionsTrend, bounce: bounceTrend, duration: durationTrend, conversion: conversionTrend };
  }, [kpis]);

  // ── Chart data ──────────────────────────────────────────────
  const sessionsByDate = useMemo(() => hasData ? getSessionsByDate(displayData) : [], [displayData, hasData]);
  const sessionsByTime = useMemo(() => hasData ? getSessionsByTime(displayData) : [], [displayData, hasData]);
  const forecastData = useMemo(() => sessionsByDate.length > 0 ? generateForecast(sessionsByDate) : [], [sessionsByDate]);

  const chartData = useMemo(() => {
    if (mode === "live") return sessionsByTime;
    return forecastData;
  }, [mode, sessionsByTime, forecastData]);

  const trafficSources = useMemo(() => hasData ? getTrafficSources(displayData) : [], [displayData, hasData]);
  const deviceDist = useMemo(() => hasData ? getDeviceDistribution(displayData) : [], [displayData, hasData]);
  const heatmap = useMemo(() => hasData ? getBrowserOSHeatmap(displayData) : { browsers: [], oses: [], data: {} }, [displayData, hasData]);
  const topCountries = useMemo(() => hasData ? getTopCountries(displayData) : [], [displayData, hasData]);
  const topPages = useMemo(() => hasData ? getTopPages(displayData) : [], [displayData, hasData]);

  const handleExportCSV = () => {
    const headers = "date,sessions,bounceRate,device,source,country\n";
    const rows = displayData.slice(0, 1000).map(r =>
      `${r.date},${r.totals_hits},${r.totals_bounces},${r.device_deviceCategory},${r.trafficSource_medium},${r.geoNetwork_country}`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "analytics_export.csv";
    a.click();
  };

  // ── Loading state ───────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl sticky top-0 z-50">
          <div className="container py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Skeleton className="w-9 h-9 rounded-lg" />
              <div>
                <Skeleton className="h-5 w-64 mb-1" />
                <Skeleton className="h-3 w-48" />
              </div>
            </div>
            <Skeleton className="h-9 w-72" />
          </div>
        </header>
        <main className="container py-6 space-y-6">
          <Skeleton className="h-28 w-full rounded-xl" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Skeleton className="h-[400px] lg:col-span-2 rounded-xl" />
            <Skeleton className="h-[400px] rounded-xl" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Skeleton className="h-[350px] rounded-xl" />
            <Skeleton className="h-[350px] rounded-xl" />
            <Skeleton className="h-[350px] rounded-xl" />
          </div>
        </main>
      </div>
    );
  }

  // ── Error state ─────────────────────────────────────────────
  if (isError) {
    return (
      <div className="min-h-screen bg-background p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error Loading Dashboard</AlertTitle>
          <AlertDescription>
            Failed to fetch traffic data. {error instanceof Error ? error.message : "Unknown error"}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // ── Dashboard ───────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center">
              <Database className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">Website Traffic Analytics Dashboard</h1>
              <div className="flex items-center gap-2">
                {mode === "live" && (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                )}
                <p className="text-xs text-muted-foreground">
                  {mode === "live"
                    ? `Live • ${displayData.length.toLocaleString()} sessions today`
                    : `Historic • ${displayData.length.toLocaleString()} records`}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <FiltersBar
              mode={mode}
              onModeChange={setMode}
              dateRange={dateRange}
              onDateRangeChange={setDateRange}
              deviceFilter={deviceFilter}
              onDeviceFilterChange={setDeviceFilter}
              sourceFilter={sourceFilter}
              onSourceFilterChange={setSourceFilter}
            />
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-secondary text-foreground rounded-md hover:bg-secondary/80 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
          </div>
        </div>
      </header>

      <main className="container py-6 space-y-6">
        {/* KPI Cards */}
        <KPIStrip
          totalSessions={kpis.totalSessions}
          bounceRate={kpis.bounceRate}
          avgDuration={kpis.avgDuration}
          conversionRate={kpis.conversionRate}
          topSource={kpis.topSource}
          sessionsTrend={trends.sessions}
          bounceTrend={trends.bounce}
          durationTrend={trends.duration}
          conversionTrend={trends.conversion}
        />

        {/* Main Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <SessionsChart data={chartData} mode={mode} />
          </div>
          <AIInsightsPanel
            bounceRate={kpis.bounceRate}
            conversionRate={kpis.conversionRate}
            totalSessions={kpis.totalSessions}
            topSource={kpis.topSource}
          />
        </div>

        {/* Mid Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <TrafficSourcesChart data={trafficSources} />
          <DevicePieChart data={deviceDist} />
          <ConversionGauge rate={kpis.conversionRate} target={2} />
        </div>

        {/* Heatmap */}
        <BrowserOSHeatmap browsers={heatmap.browsers} oses={heatmap.oses} data={heatmap.data} />

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TopPagesTable data={topPages} />
          <GeoChart data={topCountries} />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-4">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>Data: {mode === "live" ? "Real-time Feed" : "Kaggle Google Analytics Dataset"} • Powered by <span className="text-primary font-medium">React Query</span></span>
          {mode === "live" && (
            <span className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Real-time Polling Active (5s)
            </span>
          )}
        </div>
      </footer>
    </div>
  );
};

export default Index;
