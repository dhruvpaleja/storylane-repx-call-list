import { motion } from "framer-motion";
import { Reveal, Arrow } from "./motion";
import { ACCOUNTS, SKIPPED, SCANNED, ROLE, count } from "./data";

export function Strip() {
  return (
    <div className="bg-violet text-white text-[13px] text-center px-4 py-2.5">
      Not Storylane's website. A job sample by <b>Dhruv Paleja</b> for the Sales Development Representative (India) role.
    </div>
  );
}

export function Nav() {
  return (
    <div className="sticky top-0 z-30 bg-cream/85 backdrop-blur border-b border-plum/10">
      <div className="max-w-[1240px] mx-auto px-5 md:px-8 h-14 flex items-center justify-between">
        <span className="font-bold tracking-[-0.03em] text-[17px]">RepX call list <span className="text-dust font-normal">· for Storylane</span></span>
        <nav className="flex items-center gap-5 text-[14px]">
          <a href="#calls" className="hidden sm:inline text-dust hover:text-ink">Call list</a>
          <a href="#how" className="hidden sm:inline text-dust hover:text-ink">Scanner</a>
          <a href="#me" className="btn !py-2 bg-plum text-white hover:bg-plum2">About me</a>
        </nav>
      </div>
    </div>
  );
}

const SHOTS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10"];
export function Marquee() {
  const row = [...SHOTS, ...SHOTS];
  return (
    <section className="py-14 md:py-20 overflow-hidden">
      <Reveal className="max-w-[1240px] mx-auto px-5 md:px-8">
        <p className="mono text-[12px] uppercase tracking-[0.14em] text-plum">Who's on the list</p>
        <p className="mt-3 text-[18px] md:text-[20px] text-dust max-w-[60ch]">Every account came from your own customer showcase. These are demos they built with Storylane, so the RepX pitch starts from something they already own.</p>
      </Reveal>
      <div className="mt-9 flex gap-4 w-max marq">
        {row.map((s, i) => (
          <img key={i} src={`./img/${s}.jpg`} alt="A customer demo from the Storylane showcase" loading="lazy"
            className="h-[170px] md:h-[240px] w-auto rounded-[3px] border border-plum/15 shadow-[0_14px_30px_-18px_#61053c66]" />
        ))}
      </div>
    </section>
  );
}

export function Finding() {
  const agent = count("ai-agent"), chat = count("chat-swap"), none = count("no-chat");
  const qualified = ACCOUNTS.filter((a) => a.agent.includes("Qualified")).length;
  return (
    <section className="bg-ink text-cream">
      <div className="max-w-[1240px] mx-auto px-5 md:px-8 py-20 md:py-28 grid lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-20 items-center">
        <Reveal>
          <p className="mono text-[12px] uppercase tracking-[0.14em] text-gold">What the scan found</p>
          <h2 className="kin mt-4 text-[clamp(32px,4.8vw,60px)]">The easiest RepX deals are already paying someone else.</h2>
          <div className="mt-8 space-y-5 text-[17px] md:text-[19px] leading-relaxed text-mauve max-w-[52ch]">
            <p><span className="text-cream font-semibold">{qualified} accounts</span> load Qualified on their homepage. Your RepX page puts that kind of agent at "$100K+, plus your own demo and scheduling tools". These teams already have the demos.</p>
            <p><span className="text-cream font-semibold">{chat} more</span> run a plain chat box, and <span className="text-cream font-semibold">{none}</span> have nothing that talks to a visitor at all. That's {agent + chat + none} warm accounts to call, and every one already knows Storylane.</p>
            <p className="text-[15px]">The job post says the SDR will call existing customers to grow accounts. This is the list I'd start with on day one.</p>
          </div>
        </Reveal>
        <Reveal delay={.15}>
          <div className="relative">
            <img src="./img/r1.jpg" alt="RepX talking to a visitor over video, from the RepX page" className="rounded-[3px] w-full" />
            <motion.img src="./img/r2.jpg" alt="" aria-hidden initial={{ y: 30 }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 1.2 }}
              className="absolute -bottom-10 -left-6 md:-left-12 w-[48%] rounded-[3px] border-4 border-ink" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const CODE = `VENDORS = {
  "Qualified": ("ai-sdr", ["qualified.com"]),
  "Intercom":  ("chat",   ["intercom.io", "intercomcdn.com"]),
  "Drift":     ("chat",   ["driftt.com", "drift.com"]),
  "Chili Piper": ("booking", ["chilipiper.com"]),
  "Storylane": ("storylane", ["storylane.io"]),
  "Navattic":  ("demo",   ["navattic.com"]),   # + 22 more
}

def scan(page, domain):
    hits = set()
    page.on("request", lambda r: hits.update(
        v for v, (_, pats) in VENDORS.items()
        if any(p in r.url for p in pats)))
    page.goto(f"https://{domain}/")
    page.wait_for_timeout(6000)   # chat widgets load late
    page.mouse.wheel(0, 2500)     # some wait for a scroll
    ...
    return {"vendors": hits, "ctas": ctas, "bucket": classify(hits)}`;

export function How() {
  return (
    <section id="how" className="max-w-[1240px] mx-auto px-5 md:px-8 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-12 items-start">
      <Reveal>
        <p className="mono text-[12px] uppercase tracking-[0.14em] text-plum">How the list was made</p>
        <h2 className="kin mt-4 text-[clamp(30px,4.4vw,54px)]">A real browser opens each homepage and listens.</h2>
        <ol className="mt-8 space-y-4 text-[16px] md:text-[17px] text-dust max-w-[48ch]">
          <li><b className="text-ink">1.</b> Chrome loads the homepage, waits, and scrolls, because chat widgets load late.</li>
          <li><b className="text-ink">2.</b> Every network request is matched against 28 chat, agent, booking and demo tools.</li>
          <li><b className="text-ink">3.</b> The page text is checked for "book a demo", "talk to sales" and "start free".</li>
          <li><b className="text-ink">4.</b> Each account lands in a group, and the group decides the opener.</li>
        </ol>
        <p className="mt-6 text-[14px] text-dust">Scanned {SCANNED}. {ACCOUNTS.length} homepages read{SKIPPED.length ? `, ${SKIPPED.length} blocked the scan and were left out` : ""}. A widget that only loads after a cookie click can be missed, so a "no chat" account is worth a quick look before the call. It found RepX on Hospitable, the customer in your RepX case study, and on Backstory, so the matching holds up. Point it at any Apollo export to do the same for new logos.</p>
      </Reveal>
      <Reveal delay={.1}>
        <pre className="mono text-[12.5px] md:text-[13px] leading-relaxed bg-ink text-blush rounded-[3px] p-5 md:p-6 overflow-x-auto"><code>{CODE}</code></pre>
        <p className="mt-3 mono text-[12px] text-dust">python scanner/scan.py accounts.json results.json</p>
      </Reveal>
    </section>
  );
}

export function Role() {
  return (
    <section id="me" className="bg-blush/60 border-t border-plum/10">
      <div className="max-w-[1240px] mx-auto px-5 md:px-8 py-20 md:py-28">
        <Reveal>
          <p className="mono text-[12px] uppercase tracking-[0.14em] text-plum">Why me for the SDR seat</p>
          <h2 className="kin mt-4 text-[clamp(32px,5vw,64px)] max-w-[16ch]">I sell, and I build the list myself.</h2>
        </Reveal>
        <div className="mt-12 grid md:grid-cols-2 gap-x-14 gap-y-10">
          {ROLE.map(([h, t], i) => (
            <Reveal key={h} delay={i * .06}>
              <div className="border-t-2 border-plum pt-4">
                <h3 className="text-[20px] font-bold tracking-[-0.02em]">{h}</h3>
                <p className="mt-2 text-[16px] text-dust leading-relaxed max-w-[44ch]">{t}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Final() {
  return (
    <section className="bg-plum text-white relative overflow-hidden">
      <div className="absolute inset-0 grain opacity-30" aria-hidden />
      <div className="relative max-w-[1240px] mx-auto px-5 md:px-8 py-20 md:py-28">
        <Reveal>
          <h2 className="kin text-[clamp(36px,6vw,84px)] max-w-[15ch]">Give me the account list. I'll start calling.</h2>
          <p className="mt-6 text-[18px] text-blush/90 max-w-[50ch]">I'm Dhruv Paleja, 20, from Mumbai. I can join immediately and I'm happy to work any hours that match your buyers.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="mailto:chindhru@gmail.com?subject=Storylane%20SDR" className="btn bg-white text-plum hover:bg-blush">chindhru@gmail.com <Arrow className="w-4 h-4" /></a>
            <a href="https://github.com/dhruvpaleja/storylane-repx-call-list" className="btn border border-white/60 hover:bg-white hover:text-plum">The code</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
