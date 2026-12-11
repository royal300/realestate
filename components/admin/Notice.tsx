/** Shows ?ok= / ?error= messages set by admin server actions after redirect. */
export async function Notice({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const ok = typeof sp.ok === "string" ? sp.ok : null;
  const error = typeof sp.error === "string" ? sp.error : null;
  if (!ok && !error) return null;
  return (
    <div role={error ? "alert" : "status"} className={`mb-6 rounded-lg px-4 py-3 text-sm font-medium ${error ? "bg-red-50 text-red-800" : "bg-sage/70 text-forest"}`}>
      {error ?? ok}
    </div>
  );
}

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-serif text-3xl">{title}</h1>
      {children}
    </div>
  );
}
