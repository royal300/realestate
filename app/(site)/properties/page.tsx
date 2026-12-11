import type { Metadata } from "next";
import { ListingPage } from "@/components/ListingPage";

export const metadata: Metadata = {
  title: "Properties for Sale, Rent & Lease",
  description: "Search apartments, houses, villas, shops, offices and land from trusted local brokers and owners across Kolkata and North 24 Parganas.",
  alternates: { canonical: "/properties" },
};

export default async function Page(props: PageProps<"/properties">) {
  return <ListingPage title="All properties" basePath="/properties" searchParams={await props.searchParams} />;
}
