"use strict";

const byId = id => document.getElementById(id);
const query = byId("query");
const market = byId("market");
const kind = byId("kind");
const range = byId("range");
const chart = byId("chart");
const instrument = document.querySelector(".instrument");
const eventsPanel = document.querySelector(".events");
const marketNames = { US: "US", CN: "China A-share" };
const analyses = new Map(fixtures.map(asset => [asset.ticker, analyzeBars(asset.bars)]));
let selected = fixtures[0];

function price(value, asset) {
  return value.toFixed(value < 10 && asset.market === "CN" ? 3 : 2);
}

function percentage(value) {
  return (value >= 0 ? "+" : "") + value.toFixed(2) + "%";
}

function element(tag, content, className) {
  const node = document.createElement(tag);
  node.textContent = content;
  if (className) node.className = className;
  return node;
}

function renderSearch() {
  const results = filterAssets(fixtures, query.value, market.value, kind.value);
  const focusedTicker = document.activeElement?.dataset.ticker;
  if (!results.includes(selected)) selected = results[0];
  byId("results-count").textContent = results.length + (results.length === 1 ? " instrument" : " instruments");
  byId("no-results").hidden = Boolean(results.length);
  byId("results").replaceChildren(...results.map(asset => {
    const button = element("button", "", "result");
    button.type = "button";
    button.dataset.ticker = asset.ticker;
    button.setAttribute("aria-pressed", String(asset === selected));
    const name = element("div", "", "result-name");
    name.append(element("strong", asset.ticker), element("span", asset.name));
    const change = analyses.get(asset.ticker).change;
    button.append(name, element("span", percentage(change), "metric-value " + (change >= 0 ? "positive" : "negative")));
    button.addEventListener("click", () => { selected = asset; renderSearch(); });
    return button;
  }));
  if (focusedTicker) {
    [...byId("results").children].find(button => button.dataset.ticker === focusedTicker)?.focus();
  }
  instrument.hidden = !selected;
  eventsPanel.hidden = !selected;
  if (selected) renderInstrument();
}

function renderInstrument() {
  const analysis = analyses.get(selected.ticker);
  byId("instrument-meta").textContent = selected.ticker + " · " + marketNames[selected.market];
  byId("instrument-name").textContent = selected.name;
  byId("instrument-summary").textContent = "Illustrative close · " + analysis.latest.date;
  byId("instrument-price").textContent = price(analysis.latest.close, selected);
  byId("instrument-change").textContent = percentage(analysis.change);
  byId("instrument-change").className = analysis.change >= 0 ? "positive" : "negative";
  byId("trend").textContent = analysis.trend;
  byId("ema").textContent = price(analysis.ema.at(-1), selected);
  byId("range-high").textContent = price(analysis.priorRangeHigh, selected);
  byId("setup").textContent = analysis.setup;
  byId("setup-rationale").textContent = analysis.rationale;
  byId("event-list").replaceChildren(...selected.events.map(event => {
    const details = element("details", "", "event");
    const summary = element("summary", "");
    summary.append(element("span", event.date + " · " + event.category), document.createTextNode(event.title));
    details.append(summary, element("p", event.summary));
    return details;
  }));
  drawChart();
}

function drawChart() {
  if (!selected || instrument.hidden) return;
  const ctx = chart.getContext("2d");
  const styles = getComputedStyle(chart);
  const color = key => styles.getPropertyValue("--" + key).trim();
  const width = chart.clientWidth;
  const height = chart.clientHeight;
  if (!width || !height) return;
  const scale = window.devicePixelRatio || 1;
  chart.width = Math.round(width * scale);
  chart.height = Math.round(height * scale);
  ctx.scale(scale, scale);

  const sessions = Number(range.value);
  const bars = selected.bars.slice(-sessions);
  const ema = analyses.get(selected.ticker).ema.slice(-sessions);
  const top = 14;
  const bottom = height - 25;
  const left = 8;
  const right = width - 57;
  const step = (right - left) / bars.length;
  const minimum = Math.min(...bars.map(bar => bar.low), ...ema);
  const maximum = Math.max(...bars.map(bar => bar.high), ...ema);
  const padding = (maximum - minimum) * 0.07;
  const low = minimum - padding;
  const high = maximum + padding;
  const x = index => left + (index + 0.5) * step;
  const y = value => bottom - (value - low) * (bottom - top) / (high - low);

  ctx.font = "11px system-ui";
  ctx.textBaseline = "middle";
  for (let index = 0; index < 5; index++) {
    const value = high - index * (high - low) / 4;
    ctx.strokeStyle = color("line");
    ctx.beginPath();
    ctx.moveTo(left, y(value)); ctx.lineTo(right, y(value)); ctx.stroke();
    ctx.fillStyle = color("muted");
    ctx.fillText(price(value, selected), right + 7, y(value));
  }

  for (const event of selected.events) {
    const index = bars.findIndex(bar => bar.date === event.date);
    if (index < 0) continue;
    ctx.strokeStyle = color("event");
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.moveTo(x(index), top); ctx.lineTo(x(index), bottom); ctx.stroke();
    ctx.setLineDash([]);
  }

  bars.forEach((bar, index) => {
    ctx.fillStyle = color(bar.close >= bar.open ? "up" : "down");
    ctx.fillRect(x(index) - 0.5, y(bar.high), 1, y(bar.low) - y(bar.high));
    const bodyWidth = Math.max(1.5, step * 0.62);
    ctx.fillRect(x(index) - bodyWidth / 2, y(Math.max(bar.open, bar.close)), bodyWidth, Math.max(1, Math.abs(y(bar.close) - y(bar.open))));
  });

  ctx.strokeStyle = color("ema");
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x(0), y(ema[0]));
  ema.slice(1).forEach((value, index) => ctx.lineTo(x(index + 1), y(value)));
  ctx.stroke();

  ctx.fillStyle = color("muted");
  const middle = Math.floor((bars.length - 1) / 2);
  for (const index of [0, middle, bars.length - 1]) {
    const date = bars[index].date.slice(5);
    const position = Math.min(right - ctx.measureText(date).width, Math.max(left, x(index) - 15));
    ctx.fillText(date, position, height - 11);
  }
  chart.setAttribute("aria-label", selected.ticker + " synthetic candlestick chart over " + sessions
    + " sessions. Latest close " + price(bars.at(-1).close, selected) + ".");
}

document.querySelector(".filters").addEventListener("submit", event => event.preventDefault());
query.addEventListener("input", renderSearch);
market.addEventListener("change", renderSearch);
kind.addEventListener("change", renderSearch);
range.addEventListener("change", drawChart);
new ResizeObserver(drawChart).observe(chart);
renderSearch();
