"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { loadContent, type Connection, type Content } from "@/lib/studio/github";
import { rememberConnection } from "@/lib/studio/session";

const DEFAULT_REPO = process.env.NEXT_PUBLIC_REPO || "MMohammedShareeff/portfolio";
const DEFAULT_BRANCH = process.env.NEXT_PUBLIC_BRANCH || "master";

const NEW_KEY =
  "https://github.com/settings/personal-access-tokens/new" +
  "?name=Portfolio+editor&description=Publishes+content+to+my+portfolio&contents=write&actions=read";

const input =
  "w-full rounded-lg border border-muted/70 bg-surface px-3 py-2 text-body text-ink focus-visible:border-gold";

/** The locked door: nothing in the editor loads until GitHub accepts a key. */
export function Connect({
  onConnected,
  notice,
}: {
  onConnected: (connection: Connection, content: Content) => void;
  notice?: string;
}) {
  const [token, setToken] = useState("");
  const [repo, setRepo] = useState(DEFAULT_REPO);
  const [branch, setBranch] = useState(DEFAULT_BRANCH);
  const [keep, setKeep] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(notice ?? "");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const connection = { token: token.trim(), repo: repo.trim(), branch: branch.trim() };
    setBusy(true);
    setError("");
    try {
      const content = await loadContent(connection);
      rememberConnection(connection, keep);
      onConnected(connection, content);
    } catch (problem) {
      setError((problem as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center gap-6 px-4 py-10">
      <div>
        <span className="inline-flex rounded-xl bg-board p-2.5 text-gold">
          <KeyRound aria-hidden="true" className="h-5 w-5" />
        </span>
        <h1 className="mt-4 font-display text-h2 font-bold md:text-h2-lg">Portfolio editor</h1>
        <p className="mt-2 text-body text-muted">
          Only the owner can edit this site. Enter your GitHub key to unlock it.
        </p>
      </div>

      <form
        onSubmit={submit}
        className="flex flex-col gap-4 rounded-(--radius-card) border border-line bg-surface p-5"
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="token" className="text-ui font-semibold">
            GitHub key
          </label>
          <input
            id="token"
            type="password"
            autoComplete="off"
            spellCheck={false}
            required
            value={token}
            onChange={(event) => setToken(event.target.value)}
            aria-describedby="token-help"
            className={input}
          />
          <p id="token-help" className="text-ui text-muted">
            It goes from this browser to GitHub and nowhere else.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-ui">
          <input
            type="checkbox"
            checked={keep}
            onChange={(event) => setKeep(event.target.checked)}
            className="h-4 w-4 accent-[var(--gold)]"
          />
          Remember me on this device. Only on one that is yours.
        </label>

        <details>
          <summary className="cursor-pointer text-ui font-semibold text-muted">
            Repository: {repo} ({branch})
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-ui font-semibold">
              Repository
              <input
                required
                value={repo}
                onChange={(event) => setRepo(event.target.value)}
                className={input}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-ui font-semibold">
              Branch
              <input
                required
                value={branch}
                onChange={(event) => setBranch(event.target.value)}
                className={input}
              />
            </label>
          </div>
        </details>

        <p role="alert" className="text-ui font-semibold text-danger empty:hidden">
          {error}
        </p>

        <Button type="submit" disabled={busy}>
          {busy ? (
            <Loader2 aria-hidden="true" className="h-4 w-4 motion-safe:animate-spin" />
          ) : null}
          {busy ? "Opening…" : "Unlock"}
        </Button>
      </form>

      <details className="text-body">
        <summary className="cursor-pointer font-semibold">I don&apos;t have a key yet</summary>
        <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5">
          <li>
            <a
              href={NEW_KEY}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold underline"
            >
              Open GitHub&apos;s new key page
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </li>
          <li>
            Under “Repository access”, choose <strong>Only select repositories</strong> and pick{" "}
            <strong>{repo.split("/")[1] ?? repo}</strong>.
          </li>
          <li>
            Under “Permissions”, set <strong>Contents</strong> to <strong>Read and write</strong>,
            and <strong>Actions</strong> to <strong>Read-only</strong>.
          </li>
          <li>Generate it, copy it, and paste it above. GitHub shows it once.</li>
        </ol>
      </details>
    </main>
  );
}
