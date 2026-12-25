import { PageTop } from "@/components/layout/PageTop";
import { PostList } from "@/components/posts/PostList";
import { Empty } from "@/components/ui/Empty";
import { posts } from "@/content/posts";
import { pageMeta } from "@/lib/pageMeta";

const intro = "Notes on problems, projects, football and whatever else I am into.";

export const metadata = {
  ...pageMeta("Posts", intro, "/posts/"),
  ...(posts.length === 0 ? { robots: { index: false } } : {}),
};

export default function PostsPage() {
  return (
    <>
      <PageTop title="Posts" intro={intro} />
      {posts.length > 0 ? (
        <div className="wrap py-18">
          <PostList posts={posts} />
        </div>
      ) : (
        <Empty text="Nothing written yet." href="/projects/" action="See my projects" />
      )}
    </>
  );
}
