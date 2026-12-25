import { notFound } from "next/navigation";
import { PageTop } from "@/components/layout/PageTop";
import { CustomBlock } from "@/components/ui/CustomBlock";
import { ownPages } from "@/content/sections";
import { NONE, orNone, pageMeta } from "@/lib/pageMeta";

/** A section the owner made in the editor and gave a page of its own. */
type Props = { params: Promise<{ page: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return orNone(
    ownPages.map(({ id }) => ({ page: id })),
    { page: NONE },
  );
}

const find = (id: string) => ownPages.find((section) => section.id === id);

export async function generateMetadata({ params }: Props) {
  const section = find((await params).page);
  return section ? pageMeta(section.title, section.subtitle, `/${section.id}/`) : {};
}

export default async function OwnPage({ params }: Props) {
  const section = find((await params).page);
  if (!section) notFound();
  return (
    <>
      <PageTop title={section.title} intro={section.subtitle} />
      <CustomBlock section={section} bare />
    </>
  );
}
