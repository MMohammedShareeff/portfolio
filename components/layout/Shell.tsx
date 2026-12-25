import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { menu, sectionOf } from "@/content/sections";
import { DocumentRouter } from "./DocumentRouter";
import { Foot } from "./Foot";
import { RevealOnScroll } from "./RevealOnScroll";
import { TopBar } from "./TopBar";

/** What every page of the site shares. The editor does without it. */
export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <TopBar name={profile.name} links={menu} contact={sectionOf("contact")?.nav ?? null} />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Foot />
      <DocumentRouter />
      <RevealOnScroll />
    </>
  );
}
