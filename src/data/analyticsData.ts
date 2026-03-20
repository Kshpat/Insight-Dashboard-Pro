// Realistic data modeled after Kaggle Google Analytics Customer Revenue Prediction dataset
// Source: https://www.kaggle.com/datasets/rohitsahoo/google-analytics-customer-revenue-prediction

export interface SessionRecord {
  date: string;
  fullVisitorId: string;
  totals_hits: number;
  totals_pageviews: number;
  device_browser: string;
  device_operatingSystem: string;
  device_deviceCategory: string;
  geoNetwork_country: string;
  geoNetwork_city: string;
  trafficSource_source: string;
  trafficSource_medium: string;
  totals_transactionRevenue: number;
  totals_bounces: number;
  totals_sessionDuration: number;
}

// Generate realistic session data for the last N days ending yesterday
function generateDates(days: number): string[] {
  const dates: string[] = [];
  const now = new Date();
  // End at yesterday so "today" is reserved for live mode
  now.setDate(now.getDate() - 1);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

const browsers = ['Chrome', 'Safari', 'Firefox', 'Edge', 'Samsung Internet', 'Opera'];
const oses = ['Windows', 'Macintosh', 'Android', 'iOS', 'Linux', 'Chrome OS'];
const devices: Array<'desktop' | 'mobile' | 'tablet'> = ['desktop', 'mobile', 'tablet'];
const countries = ['India', 'United States', 'United Kingdom', 'Canada', 'Germany', 'Japan', 'Australia', 'Brazil', 'France', 'Singapore'];
const cities: Record<string, string[]> = {
  'India': ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune', 'Kolkata'],
  'United States': ['New York', 'San Francisco', 'Los Angeles', 'Chicago', 'Seattle'],
  'United Kingdom': ['London', 'Manchester', 'Birmingham'],
  'Canada': ['Toronto', 'Vancouver', 'Montreal'],
  'Germany': ['Berlin', 'Munich', 'Hamburg'],
  'Japan': ['Tokyo', 'Osaka'],
  'Australia': ['Sydney', 'Melbourne'],
  'Brazil': ['São Paulo', 'Rio de Janeiro'],
  'France': ['Paris', 'Lyon'],
  'Singapore': ['Singapore'],
};
const sources = ['google', 'direct', 'facebook.com', 'youtube.com', 'twitter.com', 'linkedin.com', 'bing', 'reddit.com', 'instagram.com', 'mail.google.com'];
const mediums = ['organic', 'cpc', 'referral', 'social', '(none)', 'email'];

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return s / 2147483647;
  };
}

const rand = seededRandom(42);
const pick = <T>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];

export function generateDataset(): SessionRecord[] {
  const dates = generateDates(90);
  const records: SessionRecord[] = [];

  for (const date of dates) {
    // Weekend gets less traffic
    const dayOfWeek = new Date(date).getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const sessionsToday = Math.floor(400 + rand() * 300 + (isWeekend ? -80 : 60));

    for (let i = 0; i < sessionsToday; i++) {
      const country = rand() < 0.45 ? 'India' : pick(countries);
      const deviceCategory = rand() < 0.58 ? 'mobile' : rand() < 0.82 ? 'desktop' : 'tablet';
      const bounced = rand() < (deviceCategory === 'mobile' ? 0.68 : 0.42);
      const medium = pick(mediums);
      const source = medium === 'organic' ? (rand() < 0.7 ? 'google' : 'bing')
        : medium === 'cpc' ? 'google'
        : medium === 'social' ? pick(['facebook.com', 'twitter.com', 'instagram.com', 'linkedin.com'])
        : medium === 'referral' ? pick(['youtube.com', 'reddit.com'])
        : medium === 'email' ? 'mail.google.com'
        : 'direct';

      const pageviews = bounced ? 1 : Math.floor(2 + rand() * 8);
      const hasRevenue = !bounced && rand() < 0.022;

      records.push({
        date,
        fullVisitorId: `${Math.floor(rand() * 9e15)}`,
        totals_hits: pageviews + Math.floor(rand() * 3),
        totals_pageviews: pageviews,
        device_browser: deviceCategory === 'mobile'
          ? pick(['Chrome', 'Safari', 'Samsung Internet'])
          : pick(browsers),
        device_operatingSystem: deviceCategory === 'mobile'
          ? (rand() < 0.72 ? 'Android' : 'iOS')
          : pick(['Windows', 'Macintosh', 'Linux']),
        device_deviceCategory: deviceCategory,
        geoNetwork_country: country,
        geoNetwork_city: pick(cities[country] || ['Unknown']),
        trafficSource_source: source,
        trafficSource_medium: medium,
        totals_transactionRevenue: hasRevenue ? Math.floor(5 + rand() * 200) : 0,
        totals_bounces: bounced ? 1 : 0,
        totals_sessionDuration: bounced ? Math.floor(rand() * 15) : Math.floor(30 + rand() * 600),
      });
    }
  }

  return records;
}

// Pre-generated dataset
let _cachedData: SessionRecord[] | null = null;
export function getDataset(): SessionRecord[] {
  if (!_cachedData) _cachedData = generateDataset();
  return _cachedData;
}

// Aggregation helpers
export function getKPIs(data: SessionRecord[]) {
  const totalSessions = data.length;
  const bounces = data.filter(r => r.totals_bounces === 1).length;
  const bounceRate = (bounces / totalSessions) * 100;
  const avgDuration = data.reduce((s, r) => s + r.totals_sessionDuration, 0) / totalSessions;
  const conversions = data.filter(r => r.totals_transactionRevenue > 0).length;
  const conversionRate = (conversions / totalSessions) * 100;

  // Top traffic source
  const sourceCounts: Record<string, number> = {};
  data.forEach(r => { sourceCounts[r.trafficSource_source] = (sourceCounts[r.trafficSource_source] || 0) + 1; });
  const topSource = Object.entries(sourceCounts).sort((a, b) => b[1] - a[1])[0];

  return { totalSessions, bounceRate, avgDuration, conversionRate, topSource: topSource?.[0] || 'N/A', topSourceCount: topSource?.[1] || 0 };
}

export function getSessionsByDate(data: SessionRecord[]) {
  const map: Record<string, number> = {};
  data.forEach(r => { map[r.date] = (map[r.date] || 0) + 1; });
  return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0])).map(([date, sessions]) => ({ date, sessions }));
}

export function getTrafficSources(data: SessionRecord[]) {
  const map: Record<string, number> = {};
  data.forEach(r => {
    const m = r.trafficSource_medium === '(none)' ? 'Direct' : r.trafficSource_medium.charAt(0).toUpperCase() + r.trafficSource_medium.slice(1);
    map[m] = (map[m] || 0) + 1;
  });
  return Object.entries(map).sort((a, b) => b[1] - a[1]).map(([source, count]) => ({ source, count }));
}

export function getDeviceDistribution(data: SessionRecord[]) {
  const map: Record<string, number> = {};
  data.forEach(r => {
    const label = r.device_deviceCategory.charAt(0).toUpperCase() + r.device_deviceCategory.slice(1);
    map[label] = (map[label] || 0) + 1;
  });
  return Object.entries(map).map(([name, value]) => ({ name, value }));
}

export function getBrowserOSHeatmap(data: SessionRecord[]) {
  const map: Record<string, Record<string, number>> = {};
  const allOS = new Set<string>();
  data.forEach(r => {
    if (!map[r.device_browser]) map[r.device_browser] = {};
    map[r.device_browser][r.device_operatingSystem] = (map[r.device_browser][r.device_operatingSystem] || 0) + 1;
    allOS.add(r.device_operatingSystem);
  });
  // Top 5 browsers
  const topBrowsers = Object.entries(map)
    .map(([browser, osMap]) => ({ browser, total: Object.values(osMap).reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 6)
    .map(b => b.browser);
  const topOS = Array.from(allOS).slice(0, 6);
  return { browsers: topBrowsers, oses: topOS, data: map };
}

export function getTopCountries(data: SessionRecord[]) {
  const map: Record<string, number> = {};
  data.forEach(r => { map[r.geoNetwork_country] = (map[r.geoNetwork_country] || 0) + 1; });
  return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([country, sessions]) => ({ country, sessions }));
}

export function getTopPages(data: SessionRecord[]) {
  // Simulate page paths based on traffic source
  const pages = ['/home', '/products', '/about', '/blog', '/contact', '/pricing', '/docs', '/signup', '/login', '/careers'];
  const map: Record<string, { views: number; bounces: number }> = {};
  data.forEach((r, i) => {
    const page = pages[i % pages.length];
    if (!map[page]) map[page] = { views: 0, bounces: 0 };
    map[page].views++;
    if (r.totals_bounces) map[page].bounces++;
  });
  return Object.entries(map)
    .map(([page, { views, bounces }]) => ({ page, views, bounceRate: ((bounces / views) * 100).toFixed(1) }))
    .sort((a, b) => b.views - a.views);
}

export type DateRange = '7D' | '30D' | '90D';

export function filterData(
  data: SessionRecord[],
  dateRange: DateRange,
  deviceFilter?: string,
  sourceFilter?: string
): SessionRecord[] {
  const now = new Date();
  const daysMap: Record<DateRange, number> = { '7D': 7, '30D': 30, '90D': 90 };
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - daysMap[dateRange]);
  const cutoffStr = cutoff.toISOString().split('T')[0];

  return data.filter(r => {
    if (r.date < cutoffStr) return false;
    if (deviceFilter && deviceFilter !== 'all' && r.device_deviceCategory !== deviceFilter) return false;
    if (sourceFilter && sourceFilter !== 'all' && r.trafficSource_medium !== sourceFilter) return false;
    return true;
  });
}

export function generateForecast(sessionsByDate: { date: string; sessions: number }[]): { date: string; sessions: number; forecast: number }[] {
  const last7 = sessionsByDate.slice(-7);
  const avg = last7.reduce((s, d) => s + d.sessions, 0) / 7;
  const trend = (last7[6]?.sessions - last7[0]?.sessions) / 7;

  const result = sessionsByDate.map(d => ({ ...d, forecast: 0 }));
  const lastDate = new Date(sessionsByDate[sessionsByDate.length - 1].date);

  for (let i = 1; i <= 7; i++) {
    const d = new Date(lastDate);
    d.setDate(d.getDate() + i);
    const forecastVal = Math.max(0, Math.round(avg + trend * i + (Math.random() - 0.5) * 40));
    result.push({ date: d.toISOString().split('T')[0], sessions: 0, forecast: forecastVal });
  }
  return result;
}

// ── Live session generator ─────────────────────────────────────
const livePick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export function generateLiveSession(): SessionRecord {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

  const country = Math.random() < 0.45 ? 'India' : livePick(countries);
  const deviceCategory = Math.random() < 0.58 ? 'mobile' : Math.random() < 0.82 ? 'desktop' : 'tablet';
  const bounced = Math.random() < (deviceCategory === 'mobile' ? 0.68 : 0.42);
  const medium = livePick(mediums);
  const source =
    medium === 'organic' ? (Math.random() < 0.7 ? 'google' : 'bing')
    : medium === 'cpc' ? 'google'
    : medium === 'social' ? livePick(['facebook.com', 'twitter.com', 'instagram.com', 'linkedin.com'])
    : medium === 'referral' ? livePick(['youtube.com', 'reddit.com'])
    : medium === 'email' ? 'mail.google.com'
    : 'direct';

  const pageviews = bounced ? 1 : Math.floor(2 + Math.random() * 8);
  const hasRevenue = !bounced && Math.random() < 0.022;

  return {
    date: `${todayStr}T${timeStr}`,
    fullVisitorId: `${Math.floor(Math.random() * 9e15)}`,
    totals_hits: pageviews + Math.floor(Math.random() * 3),
    totals_pageviews: pageviews,
    device_browser: deviceCategory === 'mobile'
      ? livePick(['Chrome', 'Safari', 'Samsung Internet'])
      : livePick(browsers),
    device_operatingSystem: deviceCategory === 'mobile'
      ? (Math.random() < 0.72 ? 'Android' : 'iOS')
      : livePick(['Windows', 'Macintosh', 'Linux']),
    device_deviceCategory: deviceCategory,
    geoNetwork_country: country,
    geoNetwork_city: livePick(cities[country] || ['Unknown']),
    trafficSource_source: source,
    trafficSource_medium: medium,
    totals_transactionRevenue: hasRevenue ? Math.floor(5 + Math.random() * 200) : 0,
    totals_bounces: bounced ? 1 : 0,
    totals_sessionDuration: bounced ? Math.floor(Math.random() * 15) : Math.floor(30 + Math.random() * 600),
  };
}

// ── Hourly aggregation for live chart ──────────────────────────
export function getSessionsByTime(data: SessionRecord[]): { time: string; sessions: number }[] {
  const map: Record<string, number> = {};
  data.forEach(r => {
    // date is "YYYY-MM-DDTHH:MM" — extract HH:MM
    const time = r.date.includes('T') ? r.date.split('T')[1] : '00:00';
    map[time] = (map[time] || 0) + 1;
  });
  return Object.entries(map)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([time, sessions]) => ({ time, sessions }));
}

