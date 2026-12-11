import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListingPage } from "@/components/ListingPage";
import { getNav } from "@/lib/queries";

async function findLocation(slug: string) {
  return (await getNav()).locations.find((l) => l.slug === slug);
}

export async function generateMetadata(props: PageProps<"/location/[slug]">): Promise<Metadata> {
  const l = await findLocation((await props.params).slug);
  if (!l) return {};
  return {
    title: `Property in ${l.name}, ${l.city}`,
    description: `Flats, houses, villas, commercial spaces and land for sale, rent and lease in ${l.name}, ${l.district}.`,
    alternates: { canonical: `/location/${l.slug}` },
  };
}

export default async function Page(props: PageProps<"/location/[slug]">) {
  const l = await findLocation((await props.params).slug);
  if (!l) notFound();
  return (
    <ListingPage
      title={`Properties in ${l.name}`}
      intro={`Homes, commercial spaces and land in ${l.name}, ${l.district}, ${l.state}.`}
      basePath={`/location/${l.slug}`}
      preset={{ location: l.slug }}
      searchParams={await props.searchParams}
    />
  );
}
