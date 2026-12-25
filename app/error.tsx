"use client";

import { Button } from "@/components/ui/Button";

export default function PageError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center bg-board px-6 text-center text-white">
      <h1 className="font-display text-h2 font-bold">Something went wrong</h1>
      <p className="mt-3 mb-7 text-lead text-on-board">Trying again usually fixes it.</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
