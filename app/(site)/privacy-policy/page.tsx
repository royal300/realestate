import type { Metadata } from "next";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy-policy" } };

export default async function Privacy() {
  const s = await getSettings();
  return (
    <article className="container-x prose-re max-w-3xl py-14">
      <h1 className="mb-6 font-serif text-4xl">Privacy Policy</h1>
      <p>This policy explains how {s.site_name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects and uses information when you use this website.</p>
      <h2>Information we collect</h2>
      <ul>
        <li>Details you submit through enquiry or contact forms: name, phone number, email address and your message.</li>
        <li>The property you enquired about, and the date and time of your enquiry.</li>
        <li>If you are a broker or owner who lists with us: your name, contact details and the property information you give us.</li>
        <li>Basic technical data such as IP address and browser type, used for security and to prevent abuse.</li>
      </ul>
      <h2>How we use it</h2>
      <p>We use your details only to respond to your enquiry, share information about relevant properties, and arrange site visits. We do not sell your personal information.</p>
      <h2>Sharing</h2>
      <p>Because we connect customers with local brokers and property owners, we may share your name and contact details with the broker or owner of the property you enquired about, only so they can respond to you. Brokers and owners who list with us are expected to use your details only for that purpose. We also share information where required by law.</p>
      <h2>Cookies</h2>
      <p>The public website does not use advertising cookies. A strictly necessary cookie is used only for administrator sign-in. Embedded maps and videos are provided by Google and YouTube and are subject to their own policies.</p>
      <h2>Retention and your rights</h2>
      <p>We keep enquiry records only as long as needed to handle your request and for reasonable record-keeping. You may ask us to access, correct or delete your information by contacting us{s.email ? ` at ${s.email}` : ""} or on {s.phone}.</p>
      <h2>Changes</h2>
      <p>We may update this policy from time to time. The current version is always available on this page.</p>
    </article>
  );
}
