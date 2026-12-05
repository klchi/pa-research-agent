# Architecture

The application uses static HTML, CSS, and browser JavaScript. It works from the filesystem and under a GitHub Pages repository path.

| File | Responsibility |
| --- | --- |
| `data/fixtures.js` | Generate repeatable, fictional OHLC series and define time-stamped fictional events. |
| `js/research.js` | Filter instrument records and derive EMA, trend, range and setup output. |
| `js/app.js` | Render the screener, chart, setup rationale and event list. |
| `css/style.css` | Define the responsive workbench, controls, and visual states. |

The current structure rules inspect the most recent two sessions. The earlier of the two must close beyond the high of the preceding ten sessions. BOFT requires the most recent session to close above the breakout candle's high. BOFT-PB requires a lower close with a session low at or above the old range high. These are deliberately small and inspectable demo rules.

The price series uses a fixed calendar of synthetic weekdays and omits real exchange calendars. Trend uses the latest close relative to EMA 20 and compares the latest EMA to its value five sessions earlier. The chart range changes the viewport while retaining all earlier inputs to the EMA.
