import scan from "../scanner/results.json";

export const SCANNED = scan.scanned;

const CHAT_VENDORS = ["Intercom", "Drift (Salesloft)", "HubSpot chat", "Zendesk chat", "LiveChat", "Crisp", "Tidio", "Freshchat", "Salesforce chat", "Olark", "Ada", "Chatbase"];
const AGENT_VENDORS = ["Qualified", "Warmly"];
const BOOKING = ["Chili Piper", "Calendly", "Default", "RevenueHero"];
const DEMO_RIVALS = ["Navattic", "Arcade", "Walnut", "Supademo", "Reprise", "Tourial", "Consensus", "HowdyGo"];

export const BUCKETS = [
  { id: "ai-agent", label: "Pays for another AI agent", short: "Other AI agent", tone: "bg-plum text-blush",
    why: "Their homepage loads a paid AI website agent. They already believe in the idea, so the call is about why RepX does it better with the demos they built in Storylane." },
  { id: "chat-swap", label: "Runs a plain chat widget", short: "Plain chat", tone: "bg-gold text-ink",
    why: "A chat box is there, but it isn't an agent that shows the product. The call is an upgrade: same spot on the page, now it answers and demos." },
  { id: "no-chat", label: "Nothing answers on the homepage", short: "No chat", tone: "bg-blush text-plum",
    why: "Visitors only get a button to a form. The call is about the questions that come in after hours and never get answered." },
  { id: "already-repx", label: "Already on RepX", short: "On RepX", tone: "bg-cream2 text-ink",
    why: "Already a RepX account. Skip for new pipeline, use as the reference story on other calls." },
];

const pretty = (v) => v.replace(" (Salesloft)", "");

export const ACCOUNTS = scan.accounts
  .filter((a) => !a.error && a.status && a.status < 400)
  .map((a) => {
    const v = a.vendors || [];
    return {
      ...a,
      agent: v.filter((x) => AGENT_VENDORS.includes(x)).map(pretty),
      chat: v.filter((x) => CHAT_VENDORS.includes(x)).map(pretty),
      booking: v.filter((x) => BOOKING.includes(x)),
      rivals: v.filter((x) => DEMO_RIVALS.includes(x)),
      storylaneOnHome: v.includes("Storylane"),
    };
  });

export const SKIPPED = scan.accounts.filter((a) => a.error || !a.status || a.status >= 400);

export const count = (id) => ACCOUNTS.filter((a) => a.bucket === id).length;

const ctaWords = (a) =>
  a.ctas.includes("demo") ? "book a demo" : a.ctas.includes("sales") ? "talk to sales" : a.ctas.includes("free") ? "start free" : "a contact form";

/* three opener styles, so a week of calls can test one against another */
export const STYLES = [
  { id: "q", label: "Question first" },
  { id: "o", label: "What I saw first" },
  { id: "b", label: "Short and blunt" },
];

export function opener(a, style) {
  const n = a.name;
  if (a.bucket === "ai-agent") {
    const t = a.agent[0];
    if (style === "q") return `Quick one: when someone asks ${t} on the ${n} homepage how the product works, does it show them the product, or just offer a meeting? I ask because you've already built Storylane demos, and RepX can open those right inside the chat.`;
    if (style === "o") return `I was on the ${n} site and saw ${t} running on the homepage, so you already believe a website agent is worth paying for. RepX does the same job but walks people through the Storylane demos your team already made. Worth ten minutes to compare?`;
    return `You pay for ${t} and for Storylane. RepX is both in one chat, and it shows the product instead of describing it. Open to a short side-by-side?`;
  }
  if (a.bucket === "chat-swap") {
    const t = a.chat[0];
    if (style === "q") return `When a buyer opens the ${t} chat on ${n}.com at night, who answers? RepX sits in that same spot, answers product questions, and plays your Storylane demos for them.`;
    if (style === "o") return `Saw ${n} has ${t} on the homepage. It's a good inbox, but it can't show the product. RepX can, using the Storylane demos you already have. Could I show you what that looks like on your own site?`;
    return `Your ${t} box takes messages. RepX would answer them with your own demos. Ten minutes to see it?`;
  }
  if (a.bucket === "no-chat") {
    const c = ctaWords(a);
    if (style === "q") return `Right now the ${n} homepage asks every visitor to "${c}". What happens to the ones who just have a question at 11pm? RepX answers them and shows your Storylane demos, then books the meeting when they're ready.`;
    if (style === "o") return `I looked at the ${n} homepage: plenty of good demos, but nothing that talks to a visitor before they "${c}". RepX fills that gap with the demos you already built in Storylane. Worth a look?`;
    return `Nothing on your homepage answers questions before the form. RepX would, with your own Storylane demos. Quick call?`;
  }
  return `You're already on RepX. Which pages is it booking the most meetings from? I'd love to use your story with similar teams.`;
}

export function objection(a) {
  if (a.bucket === "ai-agent")
    return { q: `"We just signed with ${a.agent[0]}."`, a: "Totally fair. Ask when it renews, and offer RepX on one page next to it until then. Your RepX page also says it's free for up to 2K visitors a month, so the trial costs them nothing." };
  if (a.bucket === "chat-swap")
    return { q: `"Our team already answers ${a.chat[0]} chats."`, a: "Great, keep them. RepX takes the first answer and the demo, then hands the hot ones to that same team with context, so they spend time on buyers, not FAQs." };
  if (a.bucket === "no-chat")
    return { q: "\"We don't want a bot on our homepage.\"", a: "Fair, most bots are annoying forms. RepX answers with the product itself and only asks for a meeting when the buyer is ready. Try it on one page, like pricing, first." };
  return { q: "\"We already have it.\"", a: "Then this call is about more pages and a case study, not a sale." };
}

export function emailLine(a) {
  if (a.bucket === "ai-agent") return `Saw ${a.agent[0]} on your homepage. RepX does that job using the Storylane demos you already built. Worth a side-by-side?`;
  if (a.bucket === "chat-swap") return `Your ${a.chat[0]} chat could be answering with your Storylane demos. Want to see it on your own site?`;
  if (a.bucket === "no-chat") return `Your homepage has demos but nothing that answers visitors before "${ctaWords(a)}". RepX can, with your own Storylane demos.`;
  return "Would love to hear which pages RepX books the most meetings from.";
}

export const ROLE = [
  ["Calls and outreach", "5+ years in sales and community at Go Shoonya, starting at 15. Over 20,000 consultations came in through word of mouth."],
  ["Hearing no all day", "600+ hiring interviews run, plus a lot of cold messages that never got a reply. I'm fine with rejection and I keep notes on why."],
  ["Building my own tools", "5 years building for the web. I built the Jyotish app at Soul Yatri, used by 5,000 astrologers, and the scanner on this page."],
  ["Based in India", "Mumbai, 20, can join immediately, any shift."],
];
