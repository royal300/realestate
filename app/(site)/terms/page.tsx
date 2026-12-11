import type { Metadata } from "next";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: "Terms and Conditions", alternates: { canonical: "/terms" } };

export default async function Terms() {
  const s = await getSettings();
  return (
    <article className="container-x prose-re max-w-3xl py-14">
      <h1 className="mb-6 font-serif text-4xl">Terms and Conditions</h1>
      <p>By using the {s.site_name} website you agree to these terms.</p>
      <h2>Listing information</h2>
      <p>Property details, prices, areas, photographs and availability are provided for general information and may change without notice. While we review listings before publication, we do not guarantee their accuracy or completeness, and photographs may be representative.</p>
      <h2>Your own checks</h2>
      <p>Nothing on this website is legal, financial or title advice. Before entering into any transaction, please independently verify ownership, approvals, documents, measurements and all other details, and take professional advice where appropriate.</p>
      <h2>Sample listings</h2>
      <p>Listings marked &ldquo;Sample listing&rdquo; are demonstration content and do not represent real properties available for transaction.</p>
      <h2>Enquiries</h2>
      <p>Submitting an enquiry does not create any agreement or reservation. Any transaction is subject to a separate written agreement between the relevant parties.</p>
      <h2>Acceptable use</h2>
      <p>You agree not to misuse the website, submit false information, attempt to access restricted areas, or copy listing content for commercial use without permission.</p>
      <h2>Liability</h2>
      <p>To the extent permitted by law, {s.site_name} is not liable for any loss arising from reliance on information on this website.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of India, with courts at Kolkata, West Bengal having jurisdiction.</p>
    </article>
  );
}
