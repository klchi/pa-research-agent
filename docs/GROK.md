# Grok integration plan

The demo uses synthetic events and runs locally with zero API calls.

## Grok API

A future backend will use the [Responses API](https://docs.grok.com/developers/rest-api-reference/inference/responses) with [X Search](https://docs.grok.com/developers/tools/x-search) and primary-source web evidence for a selected ticker and date window. Each brief will record the event category, timestamp, summary, cited sources, and open verification questions. Company filings and official releases will serve as primary evidence where available.

Text-based event analysis will remain distinct from computed OHLC indicators. Researchers will review cited evidence and label uncertain interpretations. The backend will store the API key in its own secret store. It will handle request limits, short-lived public-result caching, and a timeout that leaves the price view usable.

## Grok Bot

Pilot a daily research digest for a small test watchlist. Grok Bot would summarize the backend's existing briefs with links to the underlying evidence. The digest would be reviewed before any automated distribution.

## Evaluation

Evaluate event-category agreement and factual support on a small manually labeled event set. Check whether citations identify the original source, whether dates match, and whether conflicting claims are visible. Compare brief latency and source coverage before adding a second market to the pilot.
