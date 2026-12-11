import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListingPage } from "@/components/ListingPage";

const PAGES = {
  "for-sale": { title: "Properties for sale", intro: "Apartments, homes, villas, commercial spaces and land available to buy." },
  "for-rent": { title: "Properties for rent", intro: "Flats, houses, shops and offices available on rent." },
  "for-lease": { title: "Properties for lease", intro: "Commercial spaces, warehouses and land available on long-term lease." },
} as const;

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PAGES).map((purpose) => ({ purpose }));

export async function generateMetadata(props: PageProps<"/properties/[purpose]">): Promise<Metadata> {
  const { purpose } = await props.params;
  const p = PAGES[purpose as keyof typeof PAGES];
  return p ? { title: p.title, description: p.intro, alternates: { canonical: `/properties/${purpose}` } } : {};
}

export default async function Page(props: PageProps<"/properties/[purpose]">) {
  const { purpose } = await props.params;
  const p = PAGES[purpose as keyof typeof PAGES];
  if (!p) notFound();
  return (
    <ListingPage
      title={p.title}
      intro={p.intro}
      basePath={`/properties/${purpose}`}
      preset={{ purpose }}
      searchParams={await props.searchParams}
    />
  );
}
