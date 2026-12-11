import { SubmitButton } from "@/components/admin/ui";
import { Notice, PageTitle } from "@/components/admin/Notice";
import { getSettings, SETTING_DEFAULTS } from "@/lib/queries";
import { changePassword, saveSettings } from "../../actions";

const LABEL: Record<keyof typeof SETTING_DEFAULTS, string> = {
  site_name: "Brand name", tagline: "Footer description", phone: "Phone number", whatsapp: "WhatsApp number (with country code)",
  email: "Email address", address: "Office address", office_hours: "Office hours",
  facebook: "Facebook URL", instagram: "Instagram URL", youtube: "YouTube URL", linkedin: "LinkedIn URL",
  seo_title: "Homepage SEO title", seo_description: "Homepage meta description",
};

export default async function SettingsPage(props: PageProps<"/admin/settings">) {
  const s = await getSettings();
  return (
    <>
      <PageTitle title="Website & SEO settings" />
      <Notice searchParams={props.searchParams} />
      <form action={saveSettings} className="card grid gap-5 p-6 md:grid-cols-2">
        {(Object.keys(LABEL) as (keyof typeof LABEL)[]).map((k) => (
          <div key={k} className={k === "seo_description" || k === "tagline" ? "md:col-span-2" : ""}>
            <label htmlFor={k} className="label">{LABEL[k]}</label>
            {k === "seo_description" || k === "tagline" ? (
              <textarea id={k} name={k} defaultValue={s[k]} rows={2} maxLength={320} className="input" />
            ) : (
              <input id={k} name={k} defaultValue={s[k]} maxLength={300} className="input" />
            )}
          </div>
        ))}
        <div className="md:col-span-2"><SubmitButton>Save settings</SubmitButton></div>
      </form>

      <form action={changePassword} className="card mt-8 grid max-w-xl gap-4 p-6">
        <h2 className="font-semibold">Change admin password</h2>
        <input name="current" type="password" required autoComplete="current-password" placeholder="Current password" aria-label="Current password" className="input" />
        <input name="next" type="password" required minLength={8} autoComplete="new-password" placeholder="New password (min 8 characters)" aria-label="New password" className="input" />
        <div><SubmitButton>Update password</SubmitButton></div>
      </form>
    </>
  );
}
