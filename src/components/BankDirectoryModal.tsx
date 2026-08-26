import { useEffect, useMemo, useState } from "react";
import { getBanksInCountry } from "../data/banks";
import { COUNTRIES, getCountry } from "../data/countries";

interface Props {
  open: boolean;
  countryId: string;
  onClose: () => void;
  onSelectCountryId?: (id: string) => void;
}

export default function BankDirectoryModal({
  open,
  countryId,
  onClose,
  onSelectCountryId,
}: Props) {
  const [selectedId, setSelectedId] = useState(countryId);
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setSelectedId(countryId);
      setQuery("");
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
      getBanksInCountry(
        activeCountry.id,
        activeCountry.name,
        activeCountry.flag,
        activeCountry.dialCode
      ),
    [activeCountry]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.branchName.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        (b.state && b.state.toLowerCase().includes(q)) ||
        (b.swiftBic && b.swiftBic.toLowerCase().includes(q)) ||
        b.phone.toLowerCase().includes(q)
    );
  }, [list, query]);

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
        <div className="border-b border-slate-100 bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 px-6 py-6 text-white sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-400/30">
                🏦 Major Banks &amp; Main Branches
              </span>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Banks &amp; Main Branches in {activeCountry.flag} {activeCountry.name}
              </h2>
              <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                Verified Bank Name, Main Branch / Head Office, City, Official Helpline, 24/7 Card Block Hotlines, Email &amp; Official Portal (STD/ISD: <span className="font-mono font-bold text-amber-300">{activeCountry.dialCode}</span>).
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Switch country dropdown right inside modal */}
              <select
                value={selectedId}
                onChange={(e) => {
                  setSelectedId(e.target.value);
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

          {/* Search bar */}
          <div className="mt-5">
            <div className="relative">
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
                placeholder="Search bank name, city (e.g. State Bank of India, HDFC, Mumbai, New York, London)…"
                className="w-full rounded-xl border border-white/25 bg-white/10 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-300 outline-none backdrop-blur transition focus:border-emerald-300 focus:bg-white/15"
              />
            </div>
          </div>
        </div>

        {/* Banks List Grid */}
        <div className="max-h-[65vh] overflow-y-auto p-5 sm:p-7">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filtered.map((bank) => (
              <div
                key={bank.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-white hover:shadow-lg hover:shadow-emerald-900/10"
              >
                <div>
                  {/* Top badges: City + Type + SWIFT */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                      📍 {bank.city}{bank.state ? `, ${bank.state}` : ""}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {bank.swiftBic && (
                        <span className="rounded-md bg-slate-200/80 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700">
                          {bank.swiftBic}
                        </span>
                      )}
                      <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                        {bank.type}
                      </span>
                    </div>
                  </div>

                  {/* Bank Name */}
                  <h3 className="mt-3 text-base font-extrabold leading-snug text-slate-900">
                    {bank.name}
                  </h3>

                  {/* Main Branch / Location Details */}
                  <div className="mt-2 rounded-xl bg-white p-3 border border-slate-200/80 shadow-2xs">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      🏢 Main Branch / Head Office Location
                    </span>
                    <p className="mt-0.5 text-xs font-bold text-slate-800">{bank.branchName}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      <strong>City:</strong> {bank.city} {bank.state ? `(${bank.state})` : ""}
                    </p>
                  </div>

                  {/* Phone & Emergency Box */}
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          📞 Official Contact / Helpline Phone
                        </span>
                        <a
                          href={`tel:${bank.phone.replace(/[^+\d]/g, "")}`}
                          className="font-mono text-sm font-extrabold text-slate-900 hover:text-emerald-700"
                        >
                          {bank.phone}
                        </a>
                      </div>
                      <button
                        onClick={() => copyPhone(bank.phone, bank.id)}
                        className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 transition hover:bg-emerald-700 hover:text-white"
                        title="Copy bank phone number"
                      >
                        {copiedId === bank.id ? "✓ Copied" : "Copy"}
                      </button>
                    </div>

                    {bank.emergencyPhone && (
                      <div className="rounded-xl border border-red-200 bg-red-50/70 px-3.5 py-2">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-red-600">
                          🚨 24/7 Lost Card Block &amp; Fraud Hotline
                        </span>
                        <span className="font-mono text-xs font-extrabold text-red-700">
                          {bank.emergencyPhone}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom row: Email ID & Official Net Banking Website */}
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200/80 pt-3.5">
                  <a
                    href={`mailto:${bank.email}`}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
                    title={`Email: ${bank.email}`}
                  >
                    <span>✉️</span>
                    <span className="truncate">{bank.email}</span>
                  </a>
                  <a
                    href={bank.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-emerald-700"
                  >
                    <span>🌐</span>
                    <span>Net Banking ↗</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <p className="py-10 text-center text-sm text-slate-400">
              No banks found matching "{query}" in {activeCountry.name}.
            </p>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-6 py-3.5 text-xs text-slate-500 sm:flex-row">
          <span>
            🏦 Showing <strong>{filtered.length}</strong> major banks and main branches in {activeCountry.flag} {activeCountry.name}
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
