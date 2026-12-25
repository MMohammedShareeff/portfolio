import { MomentList } from "@/components/about/MomentList";
import { PageTop } from "@/components/layout/PageTop";
import { Empty } from "@/components/ui/Empty";
import { moments } from "@/content/moments";
import { sectionOf } from "@/content/sections";
import { pageMeta } from "@/lib/pageMeta";

const section = sectionOf("moments");
const title = section?.title ?? "Certificates and awards";

export const metadata = {
  ...pageMeta(title, section?.subtitle, "/certificates/"),
  ...(moments.length === 0 ? { robots: { index: false } } : {}),
};

export default function CertificatesPage() {
  return (
    <>
      <PageTop title={title} intro={section?.subtitle} />
      {moments.length > 0 ? (
        <div className="wrap py-18">
          <MomentList />
        </div>
      ) : (
        <Empty text="Nothing here yet." href="/about/" action="Read about me" />
      )}
    </>
  );
}
