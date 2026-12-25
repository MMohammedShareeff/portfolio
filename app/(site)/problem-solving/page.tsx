import { Climb } from "@/components/brand/Climb";
import { PageTop } from "@/components/layout/PageTop";
import { PostCard } from "@/components/posts/PostCard";
import { ContestTable } from "@/components/problems/ContestTable";
import { TextLink } from "@/components/ui/TextLink";
import { journey } from "@/content/journey";
import { platforms, problemSolvingRepo } from "@/content/platforms";
import { postsByRoom, PROBLEM_SOLVING } from "@/content/posts";
import { sectionOf } from "@/content/sections";
import { handStats } from "@/content/stats";
import { pageMeta } from "@/lib/pageMeta";
import { dayOf, ratingLine, readStats } from "@/lib/stats/read";

const section = sectionOf("cp");
const title = section?.title ?? "Problem solving";

export const metadata = pageMeta(title, section?.subtitle, "/problem-solving/");

export default function ProblemSolvingPage() {
  const codeforces = readStats("codeforces");
  const leetcode = readStats("leetcode");
  const ratings = ratingLine();
  const notes = postsByRoom(PROBLEM_SOLVING);
  const coaching = journey.find((entry) => entry.id === "code-academy");

  const figures = [
    [codeforces.solved?.total, "problems solved"],
    [ratings.length, "rated contests"],
    [codeforces.maxRating, "peak rating"],
    [codeforces.rating, ["rating now", codeforces.rank].filter(Boolean).join(", ")],
  ].filter((entry): entry is [number, string] => typeof entry[0] === "number");

  const contests = [...(codeforces.history ?? []), ...(leetcode.history ?? [])]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);

  const profiles = [
    {
      name: problemSolvingRepo.label,
      text: "My solutions, on GitHub",
      url: problemSolvingRepo.url,
    },
    {
      name: "LeetCode",
      text: leetcode.solved ? `${leetcode.solved.total} problems solved` : "My profile",
      url: platforms.leetcode.profileUrl,
    },
    ...handStats
      .filter((stat) => stat.url)
      .map((stat) => ({
        name: stat.label,
        text: stat.value ? [stat.value, stat.note].filter(Boolean).join(" ") : "My profile",
        url: stat.url!,
      })),
  ];

  return (
    <>
      <PageTop title={title} intro={section?.subtitle}>
        <Climb ratings={ratings} height={200} />
      </PageTop>

      <section aria-label="In numbers" className="wrap pt-18">
        <dl className="grid grid-cols-2 gap-x-8 gap-y-9 md:grid-cols-4">
          {figures.map(([value, label], index) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="mt-2 font-semibold text-muted">{label}</dt>
              <dd
                className={`font-display text-[clamp(2.5rem,5vw,4rem)] leading-none font-bold tracking-[-0.03em] ${index === figures.length - 1 ? "text-link" : ""}`}
              >
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-ui text-muted">From Codeforces, {dayOf(codeforces.updatedAt)}.</p>
      </section>

      {contests.length > 0 ? (
        <section aria-labelledby="contests" className="stagger wrap py-18">
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
            <h2 id="contests" className="font-display text-h2 font-bold">
              Latest contests
            </h2>
            <TextLink href={platforms.codeforces.profileUrl} external>
              Full profile on Codeforces
            </TextLink>
          </div>
          <ContestTable contests={contests} />
        </section>
      ) : null}

      {coaching ? (
        <section aria-labelledby="coaching" className="bg-tint">
          <div className="stagger wrap grid gap-x-18 gap-y-5 py-22 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
            <h2 id="coaching" className="font-display text-h2 font-bold">
              {coaching.title}
            </h2>
            <div>
              <p className="font-semibold text-link">
                {coaching.place}, {coaching.year}
              </p>
              {coaching.description ? (
                <p className="mt-2 text-lead">{coaching.description}</p>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {notes.length > 0 ? (
        <section aria-labelledby="notes" className="stagger wrap pt-18">
          <h2 id="notes" className="font-display text-h2 font-bold">
            Notes on problems
          </h2>
          <ul className="stagger mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {notes.slice(0, 6).map((post) => (
              <li key={post.slug}>
                <PostCard post={post} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-label="Other places" className="wrap py-18">
        <ul className="stagger grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
          {profiles.map((entry) => (
            <li key={entry.url}>
              <a
                href={entry.url}
                target="_blank"
                rel="noopener noreferrer"
                className="lift block h-full rounded-2xl bg-surface px-7 py-6"
              >
                <span className="block text-h4 font-bold">{entry.name}</span>
                <span className="text-muted">{entry.text}</span>
                <span className="sr-only">, opens in a new tab</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
