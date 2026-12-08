# RepX call list for Storylane

A job sample by Dhruv Paleja for Storylane's **Sales Development Representative (India)** role. Not affiliated with Storylane.

Live page: https://dhruvpaleja.github.io/storylane-repx-call-list/

## What it does

`scanner/scan.py` opens each homepage from Storylane's public customer showcase in real Chrome (Playwright), waits for late widgets, scrolls, and records every network request. Requests are matched against 28 chat, AI-agent, meeting-booking and demo tools (Qualified, Intercom, Drift, HubSpot chat, Chili Piper, Navattic, Storylane, RepX and more). The page text is checked for "book a demo", "talk to sales" and "start free". Each match keeps a proof URL.

Each account lands in a group:

| group | meaning | the call |
|---|---|---|
| ai-agent | pays for another AI website agent | side-by-side vs RepX, using demos they already built |
| chat-swap | plain chat widget | upgrade the same spot to an agent that demos |
| no-chat | nothing answers on the homepage | after-hours questions that go unanswered |
| already-repx | loads RepX already | reference story, skip for new pipeline |

The site (`src/`) turns `scanner/results.json` into a call list: three opener styles to test against each other, an objection answer, a follow-up email line, a call logger that tallies meetings per opener style (saved in the browser), and a CSV export for HubSpot or Apollo.

## Run it

```
pip install playwright
python scanner/scan.py scanner/accounts.json scanner/results.json
npm install && npm run dev
```

Limits: a widget that only loads after a cookie click can be missed, so check a "no chat" account before calling. Sites that time out are left out of the list.
