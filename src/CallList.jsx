import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { ACCOUNTS, BUCKETS, STYLES, opener, objection, emailLine, count } from "./data";
import { Reveal } from "./motion";

const KEY = "sl-calls-v1";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };

function Copy({ text, label = "Copy" }) {
  const [ok, setOk] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard?.writeText(text); setOk(true); setTimeout(() => setOk(false), 1400); }}
      className="mono text-[11px] uppercase tracking-wider px-2.5 py-1.5 border border-plum/30 rounded-[2px] text-plum hover:bg-plum hover:text-white transition-colors">
      {ok ? "Copied" : label}
    </button>
  );
}

function Tally({ log }) {
  const rows = STYLES.map((s) => {
    const r = log[s.id] || { calls: 0, meetings: 0 };
    return { ...s, ...r };
  });
  const any = rows.some((r) => r.calls);
  return (
    <div className="mt-6 border-t border-plum/15 pt-5">
      <div className="mono text-[11px] uppercase tracking-wider text-dust">This week's opener test (saved in your browser)</div>
      {!any && <p className="mt-2 text-[14px] text-dust">Log a few calls below and the styles start to compete.</p>}
      <div className="mt-3 space-y-2">
        {rows.map((r) => {
          const rate = r.calls ? r.meetings / r.calls : 0;
          return (
            <div key={r.id} className="grid grid-cols-[130px_1fr_70px] items-center gap-3 text-[13px]">
              <span className="text-ink">{r.label}</span>
              <div className="h-2 bg-blush rounded-[1px] overflow-hidden">
                <motion.div className="h-full bg-plum" animate={{ width: `${Math.round(rate * 100)}%` }} transition={{ duration: .6 }} />
              </div>
              <span className="mono text-[12px] text-dust text-right">{r.meetings}/{r.calls}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function CallList() {
  const [tab, setTab] = useState("ai-agent");
  const list = useMemo(() => ACCOUNTS.filter((a) => a.bucket === tab), [tab]);
  const [pick, setPick] = useState(null);
  const [style, setStyle] = useState("q");
  const [log, setLog] = useState({});
  useEffect(() => setLog(load()), []);
  useEffect(() => { setPick(list[0]?.domain || null); }, [tab]);
  const a = ACCOUNTS.find((x) => x.domain === pick) || list[0];
  const b = BUCKETS.find((x) => x.id === tab);
  const text = a ? opener(a, style) : "";
  const obj = a ? objection(a) : null;

  const record = (meeting) => {
    const next = { ...log, [style]: { calls: (log[style]?.calls || 0) + 1, meetings: (log[style]?.meetings || 0) + (meeting ? 1 : 0) } };
    setLog(next); localStorage.setItem(KEY, JSON.stringify(next));
  };
  const choose = (d) => {
    setPick(d);
    if (window.innerWidth < 1024) setTimeout(() => {
      const el = document.getElementById("card");
      if (window.__lenis) window.__lenis.scrollTo(el, { offset: -20 }); else el?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };
  const csv = () => {
    const rows = [["account", "domain", "bucket", "found on homepage", "opener", "email line"], ...ACCOUNTS.map((x) => [x.name, x.domain, x.bucket, [...x.agent, ...x.chat, ...x.booking].join(" + "), opener(x, style), emailLine(x)])];
    const blob = new Blob([rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const u = URL.createObjectURL(blob); const l = document.createElement("a"); l.href = u; l.download = "repx-call-list.csv"; l.click(); URL.revokeObjectURL(u);
  };

  return (
    <section id="calls" className="bg-white border-y border-plum/10">
      <div className="max-w-[1240px] mx-auto px-5 md:px-8 py-20 md:py-28">
        <Reveal>
          <p className="mono text-[12px] uppercase tracking-[0.14em] text-plum">The call list</p>
          <h2 className="kin mt-4 text-[clamp(32px,5vw,64px)] max-w-[18ch]">Pick a group, pick an account, start dialling.</h2>
        </Reveal>

        <div className="mt-10 flex gap-2 overflow-x-auto pb-1 -mx-5 px-5 md:mx-0 md:px-0" role="tablist">
          {BUCKETS.map((x) => (
            <button key={x.id} role="tab" aria-selected={tab === x.id} onClick={() => setTab(x.id)}
              className={`shrink-0 px-4 py-2.5 rounded-[2px] text-[14px] font-semibold border transition-colors ${tab === x.id ? "bg-ink text-white border-ink" : "border-plum/20 text-ink hover:border-plum"}`}>
              {x.label} <span className={`ml-1 mono text-[12px] ${tab === x.id ? "text-gold" : "text-dust"}`}>{count(x.id)}</span>
            </button>
          ))}
        </div>
        <p className="mt-4 text-[15px] text-dust max-w-[70ch]">{b?.why}</p>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6">
          <div className="border border-plum/15 rounded-[3px] max-h-[560px] overflow-y-auto scroll-thin">
            {list.length === 0 && <p className="p-5 text-dust text-[14px]">No accounts in this group from this scan.</p>}
            {list.map((x) => (
              <button key={x.domain} onClick={() => choose(x.domain)}
                className={`w-full text-left px-4 py-3.5 border-b border-plum/10 last:border-0 transition-colors ${a?.domain === x.domain ? "bg-blush" : "hover:bg-cream"}`}>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold text-[15px]">{x.name}</span>
                  <span className="mono text-[11px] text-dust">{x.domain}</span>
                </div>
                <div className="mt-1 text-[13px] text-dust truncate">
                  {[...x.agent, ...x.chat].join(", ") || "no chat found"}{x.booking.length ? ` · books with ${x.booking.join(", ")}` : ""}
                </div>
              </button>
            ))}
          </div>

          <div id="card" className="border border-plum/15 rounded-[3px] p-5 md:p-7 bg-cream scroll-mt-6">
            <AnimatePresence mode="wait">
              {a && (
                <motion.div key={a.domain + style} initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ duration: .4 }}>
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="text-[28px] md:text-[34px] font-bold tracking-[-0.03em]">{a.name}</h3>
                    <a href={`https://${a.domain}`} target="_blank" rel="noreferrer" className="mono text-[12px] text-plum underline underline-offset-4">{a.domain}</a>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[14px] text-dust">
                    <span>Agent or chat: <b className="text-ink">{[...a.agent, ...a.chat].join(", ") || "none found"}</b></span>
                    <span>Meeting booking: <b className="text-ink">{a.booking.join(", ") || "none found"}</b></span>
                    <span>Storylane on homepage: <b className="text-ink">{a.storylaneOnHome ? "yes" : "not on the homepage"}</b></span>
                  </div>
                  {[...a.agent, ...a.chat].length > 0 && a.proof && (
                    <div className="mt-2 mono text-[11px] text-dust break-all">
                      proof: {a.proof[a.agent[0] || Object.keys(a.proof).find((k) => a.chat.includes(k.replace(" (Salesloft)", ""))) || Object.keys(a.proof)[0]]}
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap gap-2">
                    {STYLES.map((s) => (
                      <button key={s.id} onClick={() => setStyle(s.id)}
                        className={`px-3 py-1.5 text-[13px] rounded-[2px] border ${style === s.id ? "bg-plum text-white border-plum" : "border-plum/25 text-plum hover:border-plum"}`}>{s.label}</button>
                    ))}
                  </div>
                  <div className="mt-4 bg-white border border-plum/15 rounded-[3px] p-4 md:p-5">
                    <div className="flex items-center justify-between"><span className="mono text-[11px] uppercase tracking-wider text-dust">Call opener</span><Copy text={text} /></div>
                    <p className="mt-2 text-[17px] md:text-[19px] leading-relaxed text-ink">{text}</p>
                  </div>
                  <div className="mt-3 grid md:grid-cols-2 gap-3">
                    <div className="bg-white border border-plum/15 rounded-[3px] p-4">
                      <div className="mono text-[11px] uppercase tracking-wider text-dust">If they say</div>
                      <p className="mt-1.5 font-semibold text-[15px]">{obj.q}</p>
                      <p className="mt-1.5 text-[14px] text-dust leading-relaxed">{obj.a}</p>
                    </div>
                    <div className="bg-white border border-plum/15 rounded-[3px] p-4">
                      <div className="flex items-center justify-between"><span className="mono text-[11px] uppercase tracking-wider text-dust">Follow-up email line</span><Copy text={emailLine(a)} /></div>
                      <p className="mt-1.5 text-[14px] text-ink leading-relaxed">{emailLine(a)}</p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <span className="text-[14px] text-dust mr-1">Made the call?</span>
                    <button onClick={() => record(false)} className="btn !py-2 !text-[14px] border border-ink/70 hover:bg-ink hover:text-white">Logged, no meeting</button>
                    <button onClick={() => record(true)} className="btn !py-2 !text-[14px] bg-plum text-white hover:bg-plum2">Booked a meeting</button>
                  </div>
                  <Tally log={log} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button onClick={csv} className="btn border border-plum text-plum hover:bg-plum hover:text-white">Download all accounts as CSV</button>
          <span className="text-[13px] text-dust">Opens in HubSpot or Apollo as a list import.</span>
        </div>
      </div>
    </section>
  );
}
