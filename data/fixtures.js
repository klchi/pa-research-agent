"use strict";

const demoAssets = [
  { ticker: "SYN-SPY", name: "US broad-market ETF", market: "US", kind: "ETF", start: 102, drift: 0.32, pattern: "follow", theme: "broad-market fund" },
  { ticker: "SYN-QQQ", name: "US growth ETF", market: "US", kind: "ETF", start: 168, drift: 0.38, pattern: "pullback", theme: "growth fund" },
  { ticker: "SYN-IWM", name: "US small-cap ETF", market: "US", kind: "ETF", start: 126, drift: -0.2, pattern: "none", theme: "small-cap fund" },
  { ticker: "SYN-AAPL", name: "US technology stock", market: "US", kind: "Stock", start: 186, drift: 0.29, pattern: "follow", theme: "technology issuer" },
  { ticker: "SYN-510300", name: "China large-cap ETF", market: "CN", kind: "ETF", start: 4.21, drift: 0.012, pattern: "follow", theme: "large-cap fund" },
  { ticker: "SYN-588000", name: "China science and technology ETF", market: "CN", kind: "ETF", start: 2.10, drift: 0.007, pattern: "pullback", theme: "science and technology fund" },
  { ticker: "SYN-600519", name: "China consumer stock", market: "CN", kind: "Stock", start: 1409, drift: -2, pattern: "none", theme: "consumer issuer" },
  { ticker: "SYN-600036", name: "China financial stock", market: "CN", kind: "Stock", start: 39, drift: 0.015, pattern: "none", theme: "financial issuer" },
];

function syntheticDates(count) {
  const date = new Date("2026-08-03T00:00:00Z");
  const dates = [];
  while (dates.length < count) {
    if (date.getUTCDay() > 0 && date.getUTCDay() < 6) {
      dates.push(date.toISOString().slice(0, 10));
    }
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return dates;
}

function syntheticBars(asset, dates, phase) {
  const step = asset.start * 0.008;
  const bars = [];
  for (const [index, date] of dates.entries()) {
    const open = bars.at(-1)?.close ?? asset.start;
    let close = asset.start + asset.drift * index
      + step * (1.65 * Math.sin(index * 0.52 + phase) + 0.5 * Math.cos(index * 1.37));
    if (asset.pattern !== "none" && index >= dates.length - 2) {
      if (index === dates.length - 2) {
        close = Math.max(...bars.slice(-10).map(bar => bar.high)) + step * 1.4;
      } else {
        close = open + step * (asset.pattern === "follow" ? 0.9 : -0.55);
      }
    }
    bars.push({
      date, open, close,
      low: Math.min(open, close) - step * (0.32 + 0.13 * (index % 3)),
      high: Math.max(open, close) + step * (0.35 + 0.12 * (index % 4)),
    });
  }
  return bars;
}

const dates = syntheticDates(65);
const fixtures = demoAssets.map((asset, index) => ({
  ...asset,
  bars: syntheticBars(asset, dates, index * 1.4),
  events: [
    {
      date: dates[63], category: "Product update", title: "Illustrative operating update",
      summary: "An invented update for a " + asset.theme + ". Compare the session range with the previous ten sessions and record whether the next close confirms the initial move.",
    },
    {
      date: dates[46], category: "Macro", title: "Fictional inflation release",
      summary: "An invented macro release. Check whether the session closed outside its recent range. A shared date alone cannot establish that the release moved the instrument.",
    },
  ],
}));
