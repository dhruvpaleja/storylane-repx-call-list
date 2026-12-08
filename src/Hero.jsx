import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { easeOut, Arrow } from "./motion";
import { ACCOUNTS, BUCKETS } from "./data";

const word = (w, i) => (
  <motion.span key={i} className="inline-block mr-[0.22em]" initial={{ opacity: 0, y: "0.5em", filter: "blur(10px)" }}
    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1, delay: 0.15 + i * 0.07, ease: easeOut }}>{w}</motion.span>
);

/* live element: replays the scan, one homepage at a time */
function ScanFeed() {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setPhase((p) => (p + 1) % 3), 900);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { if (phase === 0) setI((n) => (n + 1) % ACCOUNTS.length); }, [phase]);
  const a = ACCOUNTS[i] || {};
  const b = BUCKETS.find((x) => x.id === a.bucket);
  const found = [...(a.agent || []), ...(a.chat || []), ...(a.booking || [])];
  return (
    <div className="rounded-[3px] border border-plum/20 bg-white shadow-[0_30px_60px_-30px_#61053c55] w-full max-w-[420px]">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-plum/10">
        <span className="mono text-[11px] uppercase tracking-wider text-dust">scan.py · homepage</span>
        <span className="flex items-center gap-1.5 mono text-[11px] text-plum"><span className="w-1.5 h-1.5 rounded-full bg-plum animate-pulse" />live replay</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={a.domain} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .35 }} className="px-4 py-4">
          <div className="mono text-[13px] text-ink">GET https://{a.domain}/</div>
          <div className="mt-3 space-y-1.5 mono text-[12px] text-dust min-h-[64px]">
            <div className={phase >= 1 ? "opacity-100" : "opacity-30"}>listening to {a.requests} requests…</div>
            {phase >= 2 && (
              <div className="text-ink">{found.length ? <>found <span className="text-plum font-semibold">{found.join(", ")}</span></> : "no chat or agent found"}</div>
            )}
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="font-semibold text-[15px]">{a.name}</span>
            {phase >= 2 && b && <span className={`text-[12px] font-semibold px-2 py-1 rounded-[2px] ${b.tone}`}>{b.short}</span>}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function Hero({ agentCount, total }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const line1 = "Your showcase customers already pay for".split(" ");
  const line2 = "a website agent.".split(" ");
  return (
    <section ref={ref} className="relative overflow-hidden hills">
      <div className="absolute inset-0 grain opacity-60" aria-hidden />
      <div className="relative max-w-[1240px] mx-auto px-5 md:px-8 pt-14 md:pt-24 pb-20 md:pb-28">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .8 }} className="mono text-[12px] uppercase tracking-[0.14em] text-plum">
          For the SDR (India) role · a RepX call list
        </motion.p>
        <h1 className="kin mt-5 text-[clamp(40px,7.2vw,104px)] text-ink max-w-[14ch]">
          {line1.map(word)}
          <span className="text-plum">{line2.map((w, i) => word(w, i + line1.length))}</span>
        </h1>
        <div className="mt-10 md:mt-14 grid md:grid-cols-[1fr_auto] gap-10 md:gap-16 items-end">
          <motion.div initial={{ opacity: 0, y: 14, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1, delay: .9, ease: easeOut }}>
            <p className="text-[19px] md:text-[22px] leading-snug text-dust max-w-[34ch]">
              <span className="text-ink font-semibold">{agentCount} of the {total}</span> customers on your showcase page load a paid AI chat agent on their homepage. Just not RepX.
              I wrote a scanner, ran it on every one, and turned it into a call list with openers.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#calls" className="btn bg-plum text-white hover:bg-plum2">Open the call list <Arrow className="w-4 h-4" /></a>
              <a href="#how" className="btn border border-ink/80 text-ink hover:bg-ink hover:text-white">See the scanner</a>
            </div>
          </motion.div>
          <div className="relative md:w-[440px]">
            <motion.img style={{ y: y2 }} src="./img/r3.jpg" alt="RepX booking a meeting inside the chat, from the RepX page"
              initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, delay: .7, ease: easeOut }}
              className="hidden md:block w-[340px] ml-auto rounded-[3px] shadow-[0_30px_60px_-30px_#61053c88] rotate-[2deg]" />
            <motion.div style={{ y: y1 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.1 }}
              className="relative md:absolute md:-left-10 md:-bottom-14">
              <ScanFeed />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
