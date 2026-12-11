"use client";

import Link from "next/link";
import { useState } from "react";
import { LoaderCircle, LocateFixed, MapPin } from "lucide-react";
import { distanceKm } from "@/lib/format";

type Loc = { slug: string; name: string; lat: number | null; lng: number | null; showOnHome: boolean };

export function NearMe({ locations }: { locations: Loc[] }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [near, setNear] = useState<(Loc & { km: number })[]>([]);

  const find = () => {
    if (!navigator.geolocation) return setState("error");
    setState("busy");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const here: [number, number] = [coords.latitude, coords.longitude];
        setNear(
          locations
            .filter((l) => l.lat != null && l.lng != null)
            .map((l) => ({ ...l, km: distanceKm(here, [l.lat!, l.lng!]) }))
            .sort((a, b) => a.km - b.km)
            .slice(0, 4),
        );
        setState("done");
      },
      () => setState("error"),
      { timeout: 10_000, maximumAge: 600_000 },
    );
  };

  const chip = "glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-white transition hover:bg-white/25";

  return (
    <div>
      <button onClick={find} disabled={state === "busy"} className="btn btn-light px-6 py-3 shadow-lift">
        {state === "busy" ? <LoaderCircle className="size-4 animate-spin" /> : <LocateFixed className="size-4" />}
        {state === "busy" ? "Finding your location…" : "Find property near me"}
      </button>

      <p className="mt-5 text-sm text-white/70" aria-live="polite">
        {state === "done" && near.length > 0 && "Closest areas to you:"}
        {state === "error" && "We couldn't access your location — choose an area instead:"}
        {(state === "idle" || state === "busy" || (state === "done" && !near.length)) && "Or jump to a popular area:"}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {state === "done" && near.length
          ? near.map((l, i) => (
              <Link key={l.slug} href={`/location/${l.slug}`} className={`${chip} ${i === 0 ? "bg-white/25 ring-1 ring-beige" : ""}`}>
                <MapPin className="size-3.5 text-beige" /> {l.name}
                <span className="text-white/60">· {l.km < 1 ? "<1" : Math.round(l.km)} km</span>
              </Link>
            ))
          : locations
              .filter((l) => state === "error" || l.showOnHome)
              .map((l) => (
                <Link key={l.slug} href={`/location/${l.slug}`} className={chip}>
                  <MapPin className="size-3.5 text-beige" /> {l.name}
                </Link>
              ))}
      </div>
    </div>
  );
}
