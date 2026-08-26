import { useMemo, useState } from "react";
import { getEmbassiesInCountry } from "../data/embassies";
import type { Country } from "../data/countries";

interface Props {
  country: Country;
}

export default function EmbassyDirectory({ country }: Props) {
  const [query, setQuery] = useState("");
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  const embassies = useMemo(
    () => getEmbassiesInCountry(country.id, country.name),
    [country.id, country.name]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return embassies;
    return embassies.filter(
      (e) =>
        e.countryName.toLowerCase().includes(q) ||
        e.title.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q)
    );
  }, [embassies, query]);

  const copyNumber = (num: string, id: string) => {
    navigator.clipboard?.writeText(num).catch(() => {});
    setCopiedPhone(id);
    setTimeout(() => setCopiedPhone(null), 1800);
  };

  return (
    <section id="embassies" className="scroll-mt-32 py-12">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        {/* Banner header */}
        <div className="border-b border-slate-100 bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 px-6 py-7 text-white sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-400/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-blue-200 ring-1 ring-blue-400/30">
                🏛️ {embassies.length} Foreign Embassies & High Commissions
              </span>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                All Foreign Embassies located in {country.flag} {country.name}
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Explore every country's embassy located inside {country.name} — complete with consular telephone numbers, 24/7 citizen emergency lines, email IDs &amp; websites (STD/ISD Code: <span className="font-mono font-bold text-amber-300">{country.dialCode}</span>).
              </p>
            </div>

            {/* Search within embassies */}
            <div className="relative w-full sm:w-72">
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
                placeholder="Search embassy country (e.g. India, USA, UK, Germany, Canada)…"
                className="w-full rounded-xl border border-white/25 bg-white/10 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-300 backdrop-blur outline-none transition focus:border-amber-400 focus:bg-white/15 focus:ring-4 focus:ring-amber-300/20"
              />
            </div>
          </div>
        </div>

        {/* Embassy cards grid */}
        <div className="p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((emb) => (
              <div
                key={emb.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-5 transition duration-300 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-white hover:shadow-lg hover:shadow-blue-900/10"
              >
                <div>
                  {/* Country badge */}
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-extrabold text-blue-700">
                      <span className="text-base">{emb.flag}</span>
                      <span>{emb.countryName} Embassy</span>
                    </span>
                    <span className="rounded-full bg-slate-200/70 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                      📍 {emb.city}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-extrabold text-slate-900">{emb.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{emb.address}</p>

                  {/* Phone & Emergency numbers */}
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          📞 Embassy Phone Number
                        </span>
                        <a
                          href={`tel:${emb.phone.replace(/[^+\d]/g, "")}`}
                          className="font-mono text-sm font-extrabold text-slate-900 hover:text-blue-600"
                        >
                          {emb.phone}
                        </a>
                      </div>
                      <button
                        onClick={() => copyNumber(emb.phone, emb.id)}
                        className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-600 transition hover:bg-blue-600 hover:text-white"
                        title="Copy phone number"
                      >
                        {copiedPhone === emb.id ? "✓ Copied" : "Copy"}
                      </button>
                    </div>

                    {emb.emergencyPhone && (
                      <div className="rounded-xl border border-red-200 bg-red-50/70 px-3.5 py-2">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-red-500">
                          🚨 24/7 Citizen Emergency
                        </span>
                        <a
                          href={`tel:${emb.emergencyPhone.replace(/[^+\d]/g, "")}`}
                          className="font-mono text-xs font-extrabold text-red-700 hover:underline"
                        >
                          {emb.emergencyPhone}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Email & website actions */}
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200/80 pt-3.5">
                  <a
                    href={`mailto:${emb.email}`}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <span>✉️</span>
                    <span className="truncate">{emb.email}</span>
                  </a>
                  <a
                    href={emb.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <span>🌐</span>
                    <span>Official Site ↗</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-400">
              No embassy matching "{query}" found in {country.name}.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
