import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { PlayDiagram } from "@/components/chalk/PlayDiagram";
import { asset } from "@/lib/asset";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-1 flex-col items-center justify-center overflow-hidden bg-board px-4 py-16 text-center text-on-board">
      <PlayDiagram seed="offside" className="play-on w-full max-w-xl" />
      <p className="mt-6 font-chalk text-chalk text-gold md:text-chalk-lg">404 · flag&apos;s up</p>
      <h1 className="mt-1 font-display text-display font-bold md:text-display-lg">Offside!</h1>
      <p className="mt-4 text-body md:text-body-lg">This page doesn&apos;t exist.</p>
      <Button href={asset("/")} className="mt-8">
        Back to the home page
      </Button>
    </main>
  );
}
