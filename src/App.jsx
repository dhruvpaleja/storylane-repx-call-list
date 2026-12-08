import { SmoothScroll } from "./motion";
import Hero from "./Hero";
import CallList from "./CallList";
import { Strip, Nav, Marquee, Finding, How, Role, Final } from "./Sections";
import { ACCOUNTS, count } from "./data";

export default function App() {
  return (
    <>
      <SmoothScroll />
      <Strip />
      <Nav />
      <main>
        <Hero agentCount={count("ai-agent")} total={ACCOUNTS.length} />
        <Marquee />
        <Finding />
        <CallList />
        <How />
        <Role />
        <Final />
      </main>
      <footer className="max-w-[1240px] mx-auto px-5 md:px-8 py-8 text-[13px] text-dust">
        Made by Dhruv Paleja as a job sample. Not affiliated with Storylane. Screenshots are from storylane.io and its customer showcase.
      </footer>
    </>
  );
}
