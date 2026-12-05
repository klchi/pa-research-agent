"use strict";

function filterAssets(assets, query, market, kind) {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return assets.filter(asset => {
    const searchable = [asset.ticker, asset.name, asset.market, asset.kind].join(" ").toLowerCase();
    return (!market || asset.market === market) && (!kind || asset.kind === kind)
      && tokens.every(token => searchable.includes(token));
  });
}

function analyzeBars(bars) {
  const weight = 2 / 21;
  const ema = [bars[0].close];
  for (let index = 1; index < bars.length; index++) {
    ema[index] = (bars[index].close * weight) + (ema[index - 1] * (1 - weight));
  }
  const latest = bars.at(-1);
  const prior = bars.at(-2);
  const priorRangeHigh = Math.max(...bars.slice(-12, -2).map(bar => bar.high));
  const trend = latest.close > ema.at(-1) && ema.at(-1) > ema.at(-6) ? "Rising"
    : latest.close < ema.at(-1) && ema.at(-1) < ema.at(-6) ? "Falling" : "Mixed";
  let setup = "No match";
  let rationale = "The last two sessions did not satisfy either illustrated breakout rule.";
  if (prior.close > priorRangeHigh && latest.close > prior.high) {
    setup = "BOFT";
    rationale = "The breakout session closed above the preceding 10-session high. The next session closed above the breakout session’s high.";
  } else if (prior.close > priorRangeHigh && latest.close < prior.close && latest.low >= priorRangeHigh) {
    setup = "BOFT-PB";
    rationale = "The breakout session closed above the preceding 10-session high. The next session pulled back and held above the old range high.";
  }
  return { latest, ema, priorRangeHigh, trend, setup, rationale, change: (latest.close / prior.close - 1) * 100 };
}
