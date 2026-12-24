"use client";

import { Button } from "@/components/ui/Button";

export default function PageError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center bg-board px-4 text-center text-on-board">
      <h1 className="font-display text-h2 font-bold md:text-h2-lg">Something went wrong</h1>
      <p className="mt-3 text-body">Trying again usually fixes it.</p>
      <Button onClick={reset} className="mt-6">
        Try again
      </Button>
    </main>
  );
}
