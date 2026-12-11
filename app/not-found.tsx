import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center bg-ivory px-4 py-24 text-center">
      <div>
        <p className="eyebrow">404</p>
        <h1 className="mt-2 font-serif text-4xl">This page isn&apos;t available</h1>
        <p className="mt-3 text-muted">The property may have been sold, let out or removed.</p>
        <div className="mt-7 flex justify-center gap-3">
          <Link href="/" className="btn btn-outline">Home</Link>
          <Link href="/properties" className="btn btn-primary">Browse properties</Link>
        </div>
      </div>
    </main>
  );
}
