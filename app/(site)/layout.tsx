import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getNav, getSettings } from "@/lib/queries";

export const revalidate = 300;

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [s, nav] = await Promise.all([getSettings(), getNav()]);
  return (
    <>
      <Header phone={s.phone} />
      <main className="flex-1">{children}</main>
      <Footer s={s} nav={nav} />
    </>
  );
}
