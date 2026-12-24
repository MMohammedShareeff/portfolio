import { collections } from "./schema";
import type { Json } from "./validate";

/**
 * How the editor saves (D36): as commits, straight from the owner's browser to GitHub.
 *
 * The site is static, so there is no server to hold a password. The lock is GitHub's own: anyone can
 * open the editor page, but reading drafts back and publishing needs a key to the repository, and
 * only the owner can make one. The key is sent to api.github.com and nowhere else.
 */
export type Connection = {
  /** "owner/name". */
  repo: string;
  branch: string;
  token: string;
};

export type Content = Record<string, Json>;

/** A file waiting to be committed, by its path in /public ("/images/x.webp"). */
export type PendingFile = { path: string; blob: Blob };

export class GitHubError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const EXPLAIN: Record<number, string> = {
  401: "GitHub did not accept this key. It may have expired, or been copied without its last characters.",
  403: "This key is not allowed to do that. It needs “Contents: Read and write” for this repository.",
  404: "GitHub cannot find that repository with this key. Check the name, and that the key includes this repository.",
};

async function call<T>(
  { token }: Connection,
  path: string,
  init: { method?: string; body?: unknown; accept?: string } = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`https://api.github.com${path}`, {
      method: init.method ?? "GET",
      // GitHub lets browsers reuse an answer for a minute, which would show a stale draft here.
      cache: "no-store",
      headers: {
        accept: init.accept ?? "application/vnd.github+json",
        authorization: `Bearer ${token}`,
        "x-github-api-version": "2022-11-28",
        ...(init.body ? { "content-type": "application/json" } : {}),
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new GitHubError("Could not reach GitHub. Check your connection and try again.", 0);
  }

  if (!response.ok) {
    throw new GitHubError(
      EXPLAIN[response.status] ?? `GitHub answered with an error (${response.status}).`,
      response.status,
    );
  }
  return (init.accept?.includes("raw") ? response.text() : response.json()) as Promise<T>;
}

const encodePath = (path: string) => path.split("/").map(encodeURIComponent).join("/");

async function headOf(connection: Connection): Promise<string> {
  const { repo, branch } = connection;
  const ref = await call<{ object: { sha: string } }>(
    connection,
    `/repos/${repo}/git/ref/heads/${encodePath(branch)}`,
  );
  return ref.object.sha;
}

function readFile(connection: Connection, path: string, at: string): Promise<string> {
  return call<string>(
    connection,
    `/repos/${connection.repo}/contents/${encodePath(path)}?ref=${at}`,
    { accept: "application/vnd.github.raw+json" },
  );
}

export const toFile = (value: Json) => `${JSON.stringify(value, null, 2)}\n`;

/** Checks the key, then reads every collection as it stands on the branch. */
export async function loadContent(connection: Connection): Promise<Content> {
  await call(connection, `/repos/${connection.repo}`);
  const head = await headOf(connection);

  try {
    const entries = await Promise.all(
      collections.map(
        async ({ name, file }) =>
          [name, JSON.parse(await readFile(connection, file, head)) as Json] as const,
      ),
    );
    return Object.fromEntries(entries);
  } catch (error) {
    if (error instanceof GitHubError && error.status === 404) {
      throw new GitHubError(
        `The branch “${connection.branch}” does not have this version of the site yet.`,
        404,
      );
    }
    throw error;
  }
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new GitHubError("Could not read one of the files.", 0));
    reader.readAsDataURL(blob);
  });
}

/**
 * Publishes every change as **one** commit, so the site can never be built half-updated.
 *
 * If the same content was changed somewhere else since it was loaded (another device, or by hand),
 * it stops rather than overwriting that work.
 */
export async function publish(
  connection: Connection,
  changes: { name: string; before: Json; after: Json }[],
  files: PendingFile[],
): Promise<string> {
  const { repo, branch } = connection;
  const head = await headOf(connection);
  const fileFor = (name: string) => collections.find((entry) => entry.name === name)!.file;

  for (const change of changes) {
    const current = JSON.parse(await readFile(connection, fileFor(change.name), head)) as Json;
    if (JSON.stringify(current) !== JSON.stringify(change.before)) {
      throw new GitHubError(
        `“${change.name}” was changed somewhere else since you opened it. Copy anything you need, then reload this page to get the newer version.`,
        409,
      );
    }
  }

  const uploads = [];
  for (const { path, blob } of files) {
    const { sha } = await call<{ sha: string }>(connection, `/repos/${repo}/git/blobs`, {
      method: "POST",
      body: { content: await toBase64(blob), encoding: "base64" },
    });
    uploads.push({ path: `public${path}`, mode: "100644", type: "blob", sha });
  }

  const parent = await call<{ tree: { sha: string } }>(
    connection,
    `/repos/${repo}/git/commits/${head}`,
  );
  const tree = await call<{ sha: string }>(connection, `/repos/${repo}/git/trees`, {
    method: "POST",
    body: {
      base_tree: parent.tree.sha,
      tree: [
        ...changes.map(({ name, after }) => ({
          path: fileFor(name),
          mode: "100644",
          type: "blob",
          content: toFile(after),
        })),
        ...uploads,
      ],
    },
  });
  const commit = await call<{ sha: string }>(connection, `/repos/${repo}/git/commits`, {
    method: "POST",
    body: {
      message: `content: update ${changes.map((change) => change.name).join(", ")}`,
      tree: tree.sha,
      parents: [head],
    },
  });

  try {
    await call(connection, `/repos/${repo}/git/refs/heads/${encodePath(branch)}`, {
      method: "PATCH",
      body: { sha: commit.sha, force: false },
    });
  } catch (error) {
    if (error instanceof GitHubError && error.status === 422) {
      throw new GitHubError("Something else was published at the same moment. Try again.", 422);
    }
    throw error;
  }
  return commit.sha;
}

export type BuildState = "waiting" | "building" | "live" | "failed" | "unknown";

/** Where the rebuild has got to. A key without “Actions: Read” cannot see, which is fine. */
export async function buildState(connection: Connection, sha: string): Promise<BuildState> {
  try {
    const { workflow_runs: runs } = await call<{
      workflow_runs: { status: string; conclusion: string | null }[];
    }>(connection, `/repos/${connection.repo}/actions/runs?head_sha=${sha}&per_page=1`);
    const run = runs[0];
    if (!run) return "waiting";
    if (run.status !== "completed") return "building";
    return run.conclusion === "success" ? "live" : "failed";
  } catch {
    return "unknown";
  }
}
