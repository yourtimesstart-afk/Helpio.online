import { useEffect, useMemo, useState } from "react";
import { getFilmPermitsByCountry } from "../data/filmPermits";
import { COUNTRIES, getCountry } from "../data/countries";

interface Props {
  open: boolean;
  countryId: string;
  onClose: () => void;
  onSelectCountryId?: (id: string) => void;
}

export default function FilmPermitModal({
  open,
  countryId,
  onClose,
  onSelectCountryId,
}: Props) {
  const [selectedId, setSelectedId] = useState(countryId);
  const [query, setQuery] = useState("");
  const [selectedState, setSelectedState] = useState("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setSelectedId(countryId);
      setQuery("");
      setSelectedState("All");
    }
  }, [open, countryId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const activeCountry = getCountry(selectedId);
  const list = useMemo(
    () =>
      getFilmPermitsByCountry(
        activeCountry.id,
        activeCountry.name,
        activeCountry.flag,
        activeCountry.dialCode
      ),
    [activeCountry]
  );

  const states = useMemo(() => {
    const st = Array.from(new Set(list.map((f) => f.state))).filter(Boolean);
    return ["All", ...st];
  }, [list]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter((f) => {
      const matchState = selectedState === "All" || f.state === selectedState;
      if (!matchState) return false;
      if (!q) return true;
      return (
        f.state.toLowerCase().includes(q) ||
        f.city.toLowerCase().includes(q) ||
        f.authorityName.toLowerCase().includes(q) ||
        f.address.toLowerCase().includes(q) ||
        f.permitsCovered.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [list, query, selectedState]);

  const copyPhone = (num: string, id: string) => {
    navigator.clipboard?.writeText(num).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[85] flex items-start justify-center overflow-y-auto bg-slate-950/85 p-3 backdrop-blur-sm sm:p-5">
      <div className="my-6 w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        {/* Top Header Banner */}
        <div className="border-b border-slate-100 bg-gradient-to-r from-red-800 via-rose-900 to-slate-950 px-6 py-6 text-white sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-rose-300 ring-1 ring-red-400/30">
                🎬 Videography &amp; Film Shooting Permits
              </span>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Film Shooting Authorities in {activeCountry.flag} {activeCountry.name}
              </h2>
              <p className="mt-1 text-xs text-rose-100 sm:text-sm">
                State-by-State film commissions, single-window shooting permit cells, drone clearances, official contact numbers, email IDs &amp; office addresses.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Switch country dropdown */}
              <select
                value={selectedId}
                onChange={(e) => {
                  setSelectedId(e.target.value);
                  setSelectedState("All");
                  if (onSelectCountryId) onSelectCountryId(e.target.value);
                }}
                className="rounded-xl border border-white/25 bg-white/15 px-3 py-2 text-xs font-bold text-white outline-none backdrop-blur transition hover:bg-white/25"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.id} value={c.id} className="text-slate-900">
                    {c.flag} {c.name} ({c.dialCode})
                  </option>
                ))}
              </select>

              <button
                onClick={onClose}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                aria-label="Close"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Search + State Filter */}
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search state, city, authority (e.g. Gujarat, Maharashtra, California, London, Drone)…"
                className="w-full rounded-xl border border-white/25 bg-white/10 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-300 outline-none backdrop-blur transition focus:border-rose-300 focus:bg-white/15"
              />
            </div>

            {states.length > 2 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {states.map((st) => (
                  <button
                    key={st}
                    onClick={() => setSelectedState(st)}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                      selectedState === st
                        ? "bg-rose-400 text-slate-950 shadow-sm"
                        : "bg-white/15 text-white hover:bg-white/25"
                    }`}
                  >
                    {st === "All" ? "All States/Regions" : st}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Permits List Grid */}
        <div className="max-h-[65vh] overflow-y-auto p-5 sm:p-7">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-rose-300 hover:bg-white hover:shadow-lg hover:shadow-rose-900/10"
              >
                <div>
                  {/* State & City badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-0.5 text-xs font-extrabold text-rose-800">
                      📍 {item.state} — {item.city}
                    </span>
                    {item.turnaroundDays && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                        ⏱️ {item.turnaroundDays}
                      </span>
                    )}
                  </div>

                  {/* Authority Name */}
                  <h3 className="mt-3 text-base font-extrabold leading-snug text-slate-900">
                    {item.authorityName}
                  </h3>

                  {/* Office Address */}
                  <div className="mt-2 rounded-xl bg-white p-3 border border-slate-200/80">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      🏢 Official Office Address
                    </span>
                    <p className="mt-0.5 text-xs font-medium text-slate-700 leading-relaxed">
                      {item.address}
                    </p>
                  </div>

                  {/* Phone & Urgent Support */}
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          📞 Official Contact / Shooting Helpline
                        </span>
                        <a
                          href={`tel:${item.phone.replace(/[^+\d]/g, "")}`}
                          className="font-mono text-sm font-extrabold text-slate-900 hover:text-rose-700"
                        >
                          {item.phone}
                        </a>
                      </div>
                      <button
                        onClick={() => copyPhone(item.phone, item.id)}
                        className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 transition hover:bg-rose-700 hover:text-white"
                        title="Copy phone number"
                      >
                        {copiedId === item.id ? "✓ Copied" : "Copy"}
                      </button>
                    </div>

                    {item.emergencyContact && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-700">
                          🚨 Fast-Track / Urgent Shooting Support
                        </span>
                        <span className="font-mono text-xs font-extrabold text-amber-900">
                          {item.emergencyContact}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Drone / Aerial Videography Note */}
                  {item.droneClearanceInfo && (
                    <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/60 p-2.5 text-xs text-blue-900">
                      <span className="font-bold">🚁 Drone / Aerial Clearance: </span>
                      <span className="text-blue-800">{item.droneClearanceInfo}</span>
                    </div>
                  )}

                  {/* Permits Covered Tags */}
                  <div className="mt-3 flex flex-wrap gap-1">
                    {item.permitsCovered.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[10px] font-bold text-slate-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bottom row: Email & Single Window Portal Link */}
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200/80 pt-3.5">
                  <a
                    href={`mailto:${item.email}`}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-rose-400 hover:bg-rose-50 hover:text-rose-800"
                    title={`Email: ${item.email}`}
                  >
                    <span>✉️</span>
                    <span className="truncate">{item.email}</span>
                  </a>
                  <a
                    href={item.onlinePortalUrl || item.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-600 bg-rose-600 px-3 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-rose-700"
                  >
                    <span>🌐</span>
                    <span>Apply Portal ↗</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <p className="py-10 text-center text-sm text-slate-400">
              No film permit authority found matching "{query}" in {activeCountry.name}.
            </p>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-6 py-3.5 text-xs text-slate-500 sm:flex-row">
          <span>
            🎬 Showing <strong>{filtered.length}</strong> shooting permit authorities in {activeCountry.flag} {activeCountry.name}
          </span>
          <button
            onClick={onClose}
            className="rounded-lg bg-slate-200 px-3.5 py-1.5 font-bold text-slate-700 transition hover:bg-slate-300"
          >
            Close window
          </button>
        </div>
      </div>
    </div>
  );
}
