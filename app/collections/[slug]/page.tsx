import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionItems } from "@/components/collections";
import { ThemedImage } from "@/components/themed-image";
import { Breadcrumbs, ButtonLink, JsonLd } from "@/components/ui";
import { getCollection, getCollections } from "@/lib/content";
import { collectionHref, formatTotal, itemHref, plural } from "@/lib/format";
import { breadcrumbLd, collectionLd, pageMetadata, personLd } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => getCollections().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = getCollection((await params).slug);
  if (!collection) return {};
  return pageMetadata({
    title: collection.title,
    description: collection.description,
    path: collectionHref(collection),
    ownImage: true,
  });
}

export default async function CollectionPage({ params }: Props) {
  const collection = getCollection((await params).slug);
  if (!collection) notFound();

  const { title, description, coverImage, coverAlt, items } = collection;
  const trail = [
    { name: "Home", path: "/" },
    { name: "Collections", path: "/collections" },
    { name: title, path: collectionHref(collection) },
  ];

  return (
    <>
      <JsonLd graph={[collectionLd(collection), personLd(), breadcrumbLd(trail)]} />
      <div className="shell grid gap-10 pt-8 pb-24 lg:grid-cols-12 lg:gap-12 lg:pt-12">
        <header className="lg:sticky lg:top-10 lg:col-span-4 lg:self-start">
          <Breadcrumbs trail={[trail[1]]} />
          <div className="relative mt-5 aspect-16/10 overflow-hidden rounded-md border border-rule-strong">
            <ThemedImage src={coverImage} alt={coverAlt} fill preload fetchPriority="high" sizes="(min-width: 1024px) 390px, 100vw" className="object-cover" />
          </div>
          <h1 className="headline mt-6 text-[2.75rem] sm:text-5xl">{title}</h1>
          <p className="mt-5 text-xl leading-normal text-ink-2">{description}</p>
          <p className="meta mt-5 flex gap-x-5 text-meta">
            <span>{plural(items.length, "entry", "entries")}</span>
            <span>{formatTotal(items)}</span>
          </p>
          <div className="mt-7">
            <ButtonLink href={itemHref(items[0])} variant="solid">
              Start with the first
              <ArrowRight aria-hidden size={16} strokeWidth={1.5} />
            </ButtonLink>
          </div>
        </header>
        <div className="border-t border-rule-strong lg:col-span-8">
          <CollectionItems items={items} />
        </div>
      </div>
    </>
  );
}
