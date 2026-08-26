import { useEffect, useMemo, useState } from "react";
import { getUniversitiesByCountry } from "../data/universities";
import { COUNTRIES, getCountry } from "../data/countries";

interface Props {
  open: boolean;
  countryId: string;
  onClose: () => void;
  onSelectCountryId?: (id: string) => void;
}

export default function UniversityDirectoryModal({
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
      getUniversitiesByCountry(
        activeCountry.id,
        activeCountry.name,
        activeCountry.flag,
        activeCountry.dialCode
      ),
    [activeCountry]
  );

  const states = useMemo(() => {
    const st = Array.from(new Set(list.map((u) => u.state))).filter(Boolean);
    return ["All", ...st];
  }, [list]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter((u) => {
      const matchState = selectedState === "All" || u.state === selectedState;
      if (!matchState) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q) ||
        u.state.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q)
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
    <div className="fixed inset-0 z-[85] flex items-start justify-center overflow-y-auto bg-slate-950/80 p-3 backdrop-blur-sm sm:p-5">
      <div className="my-6 w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        {/* Top Header Banner */}
        <div className="border-b border-slate-100 bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 px-6 py-6 text-white sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                🎓 {list.length}+ Major Higher Education Universities
              </span>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {list.length}+ Universities in {activeCountry.flag} {activeCountry.name}
              </h2>
              <p className="mt-1 text-xs text-blue-100 sm:text-sm">
                Complete directory: <strong>City Name (શહેર)</strong>, <strong>State Name (રાજ્ય)</strong>, <strong>University Name</strong>, <strong>Contact/Mobile Phone</strong>, <strong>Email Address</strong> &amp; <strong>Website</strong> (STD/ISD Code: <span className="font-mono font-bold text-amber-300">{activeCountry.dialCode}</span>).
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Switch country dropdown right inside modal */}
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

          {/* Search + State Filter Bar */}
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
                placeholder="Search university name, city (e.g. Ahmedabad, Delhi, Mumbai, Surat)…"
                className="w-full rounded-xl border border-white/25 bg-white/10 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-300 outline-none backdrop-blur transition focus:border-amber-300 focus:bg-white/15"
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
                        ? "bg-amber-400 text-slate-950 shadow-sm"
                        : "bg-white/15 text-white hover:bg-white/25"
                    }`}
                  >
                    {st === "All" ? "All States" : st}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Universities List Grid */}
        <div className="max-h-[65vh] overflow-y-auto p-5 sm:p-7">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filtered.map((uni) => (
              <div
                key={uni.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-white hover:shadow-lg hover:shadow-blue-900/10"
              >
                <div>
                  {/* Top badges: State + City + Type */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-extrabold text-blue-800">
                      📍 {uni.city}, {uni.state}
                    </span>
                    {uni.type && (
                      <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-700">
                        {uni.type}
                      </span>
                    )}
                  </div>

                  {/* University Name */}
                  <h3 className="mt-3 text-base font-extrabold leading-snug text-slate-900">
                    {uni.name}
                  </h3>

                  {/* Location row: City & State highlighted */}
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-200/70 px-2 py-0.5">
                      🏛️ <strong>City:</strong> {uni.city}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-200/70 px-2 py-0.5">
                      🗺️ <strong>State:</strong> {uni.state}
                    </span>
                  </div>

                  {/* Mobile / Contact Phone Number Box */}
                  <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        📞 Contact / Phone Number
                      </span>
                      <a
                        href={`tel:${uni.phone.replace(/[^+\d]/g, "")}`}
                        className="font-mono text-sm font-extrabold text-slate-900 hover:text-blue-600"
                      >
                        {uni.phone}
                      </a>
                    </div>
                    <button
                      onClick={() => copyPhone(uni.phone, uni.id)}
                      className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 transition hover:bg-blue-600 hover:text-white"
                      title="Copy university contact number"
                    >
                      {copiedId === uni.id ? "✓ Copied" : "Copy"}
                    </button>
                  </div>
                </div>

                {/* Bottom row: Email ID & Official Website */}
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200/80 pt-3.5">
                  <a
                    href={`mailto:${uni.email}`}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    title={`Email: ${uni.email}`}
                  >
                    <span>✉️</span>
                    <span className="truncate">{uni.email}</span>
                  </a>
                  <a
                    href={uni.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-blue-600 bg-blue-600 px-3 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-blue-700"
                  >
                    <span>🌐</span>
                    <span>Website ↗</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <p className="py-10 text-center text-sm text-slate-400">
              No universities found matching "{query}" in {activeCountry.name}.
            </p>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-6 py-3.5 text-xs text-slate-500 sm:flex-row">
          <span>
            🎓 Showing <strong>{filtered.length}</strong> universities in {activeCountry.flag} {activeCountry.name} (City, State, Contact Number, Email & Website)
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
