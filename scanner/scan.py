"""Scan a list of Storylane customer homepages and report what each one runs
for website chat, meeting booking and product demos, plus the main call to action.

Usage: python scan.py accounts.json results.json
Needs: pip install playwright (uses the installed Chrome).
"""
import json, re, sys, time
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

VENDORS = {
    # website chat / bots
    "Intercom": ("chat", ["intercom.io", "intercomcdn.com"]),
    "Drift (Salesloft)": ("chat", ["driftt.com", "drift.com"]),
    "HubSpot chat": ("chat", ["usemessages.com", "hubspot.com/conversations"]),
    "Zendesk chat": ("chat", ["zdassets.com", "zopim.com"]),
    "LiveChat": ("chat", ["livechatinc.com"]),
    "Crisp": ("chat", ["crisp.chat"]),
    "Tidio": ("chat", ["tidio.co"]),
    "Freshchat": ("chat", ["freshchat.com", "wchat.freshworks", "fw-cdn.com"]),
    "Salesforce chat": ("chat", ["embeddedservice", "salesforceliveagent", "salesforce-scrt.com"]),
    "Olark": ("chat", ["olark.com"]),
    "Ada": ("chat", ["ada.support"]),
    "Chatbase": ("chat", ["chatbase.co"]),
    "Qualified": ("ai-sdr", ["qualified.com"]),
    "Warmly": ("ai-sdr", ["warmly.ai"]),
    "RepX": ("repx", ["storylane.io/js/v1/repx"]),  # RepX loads js.storylane.io/js/v1/repx.js
    # meeting booking
    "Chili Piper": ("booking", ["chilipiper.com"]),
    "Calendly": ("booking", ["calendly.com"]),
    "Default": ("booking", ["default.com"]),
    "RevenueHero": ("booking", ["revenuehero.io"]),
    # demo tools
    "Storylane": ("storylane", ["storylane.io"]),
    "Navattic": ("demo", ["navattic.com"]),
    "Arcade": ("demo", ["arcade.software"]),
    "Walnut": ("demo", ["walnut.io", "teamwalnut.com"]),
    "Supademo": ("demo", ["supademo.com"]),
    "Reprise": ("demo", ["getreprise.com", "reprise.com"]),
    "Tourial": ("demo", ["tourial.com"]),
    "Consensus": ("demo", ["goconsensus.com"]),
    "HowdyGo": ("demo", ["howdygo.com"]),
}
CTAS = [
    ("demo", r"\b(book|request|get|schedule|see)\s+(a\s+)?(live\s+)?demo\b"),
    ("sales", r"\b(talk|speak|contact)\s+(to|with)?\s*(our\s+)?sales\b|\bcontact sales\b"),
    ("free", r"\b(start|try)\s+(for\s+)?free\b|\bfree trial\b|\bsign up free\b"),
    ("tour", r"\b(take|explore)\s+(a|the)\s+(product\s+)?tour\b|\binteractive demo\b"),
]


def classify(found):
    kinds = {VENDORS[v][0] for v in found}
    if "repx" in kinds:
        return "already-repx"
    if "ai-sdr" in kinds:
        return "ai-agent"
    if "chat" in kinds:
        return "chat-swap"
    return "no-chat"


def scan(page, domain):
    hits, seen, proof = set(), [], {}
    def on_req(req):
        u = req.url.lower()
        seen.append(u)
        host = urlparse(u).netloc
        for name, (_, pats) in VENDORS.items():
            # match on the request host, or on the path for widgets served from a CDN
            if any(p in host or (("/" in p or "." not in p) and p in u) for p in pats):
                hits.add(name)
                proof.setdefault(name, u[:140])
    page.on("request", on_req)
    t0 = time.time()
    try:
        r = page.goto(f"https://{domain}/", wait_until="domcontentloaded", timeout=40000)
        page.wait_for_timeout(6000)
        page.mouse.wheel(0, 2500)
        page.wait_for_timeout(4000)
        html = page.content().lower()
        for name, (_, pats) in VENDORS.items():
            for p in pats:
                m = re.search(r"(?:src|href)=[\"'][^\"']*" + re.escape(p) + r"[^\"']*", html) if "." in p else None
                if m:
                    hits.add(name)
                    proof.setdefault(name, m.group(0)[:140])
        text = page.inner_text("body")
        ctas = sorted({k for k, rx in CTAS if re.search(rx, text, re.I)})
        status, final = (r.status if r else None), page.url
    except Exception as e:
        return {"domain": domain, "error": str(e).splitlines()[0][:160]}
    finally:
        page.remove_listener("request", on_req)
    return {
        "domain": domain, "final": urlparse(final).netloc, "status": status,
        "vendors": sorted(hits), "proof": proof, "ctas": ctas, "bucket": classify(hits),
        "requests": len(seen), "secs": round(time.time() - t0, 1),
    }


def main(src, out):
    accounts = json.load(open(src))
    results = []
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", headless=True)
        ctx = b.new_context(user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
                            viewport={"width": 1366, "height": 900})
        for name, domain in accounts:
            page = ctx.new_page()
            res = {"name": name, **scan(page, domain)}
            page.close()
            print(json.dumps(res), flush=True)
            results.append(res)
        b.close()
    json.dump({"scanned": time.strftime("%Y-%m-%d"), "accounts": results}, open(out, "w"), indent=1)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
