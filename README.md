# PA Research Agent

An interactive price-action research demo for US and China A-share stocks and ETFs. It shows how a researcher can check market structure, review a specific setup, and inspect an event on the same timeline.

## Try the demo

[Open the public demo](https://pa-research-agent.atoota717.chatgpt.site). See the [desktop](screenshots/desktop.png) and [mobile](screenshots/mobile.png) previews.

Open [index.html](index.html) in a browser or serve the repository from its root.

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000/`. The demo runs with no accounts, keys, or build dependencies.

1. Try `SYN-SPY` to see a breakout with follow-through. Select `SYN-QQQ` to see a pullback that holds the previous range high.
2. Choose **China A-share** and **ETF** to compare two synthetic Chinese ETF examples.
3. Switch between 30 and 60 sessions and expand the events below the chart. Dotted chart markers identify their dates.

All prices, ticker identifiers, and events are synthetic, even when the identifier resembles an exchange-listed ticker. Observed price movement on an event date gives timing context. Causality requires separate evidence.

## Implementation

- Search eight synthetic stock and ETF fixtures by ticker or name, with market and asset-type filters.
- Render daily candlesticks, a 20-session EMA, and fictional event markers.
- Calculate trend, the prior 10-session high, BOFT and BOFT-PB examples, and one-session price changes from the same price series.
- Keep all interactions in the browser. Grok integration is planned.

Read the [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md), and [Grok integration plan](docs/GROK.md).

## GitHub Pages

In repository **Settings → Pages**, select **Deploy from a branch**, then choose `main` and `/(root)`. All site assets use relative paths, so the same files work under the repository's Pages URL. The root `.nojekyll` file serves the static files directly.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
