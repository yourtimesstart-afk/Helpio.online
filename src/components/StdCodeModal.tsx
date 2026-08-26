import { useEffect, useMemo, useState } from "react";
import { COUNTRIES } from "../data/countries";
import { useLanguage } from "../context/LanguageContext";

interface Props {
  open: boolean;
  onClose: () => void;
  onSelectCountry?: (id: string) => void;
}

export default function StdCodeModal({ open, onClose, onSelectCountry }: Props) {
  useLanguage();
  const [query, setQuery] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    if (open) setQuery("");
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
    );
  }, [query]);

  const copyDialCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-slate-950/75 p-4 backdrop-blur-sm sm:items-center">
      <div className="my-8 w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-5 text-white">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
              📞 STD / ISD Calling Codes
            </span>
            <h3 className="mt-1.5 text-xl font-extrabold tracking-tight">
              International Country Dialing Codes
            </h3>
            <p className="mt-0.5 text-xs text-blue-100">
              Click any STD/ISD code to copy (+91, +1, +44…) or click the country to open its helpline desk.
            </p>
          </div>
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

        {/* Search */}
        <div className="border-b border-slate-100 px-6 py-3.5">
          <div className="relative">
            <svg
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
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
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by country name or STD/ISD code (e.g. India, +91, USA, +44)…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* List */}
        <div className="max-h-[55vh] overflow-y-auto px-4 py-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {filtered.map((c) => {
              const isCopied = copiedCode === c.dialCode;
              return (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs transition hover:border-blue-200 hover:bg-blue-50/30"
                >
                  <button
                    onClick={() => {
                      if (onSelectCountry) {
                        onSelectCountry(c.id);
                        onClose();
                      }
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    title={`Open ${c.name} Helplines`}
                  >
                    <span className="text-2xl">{c.flag}</span>
                    <span className="min-w-0 truncate text-sm font-extrabold text-slate-900 hover:text-blue-600">
                      {c.name}
                    </span>
                  </button>

                  <button
                    onClick={() => copyDialCode(c.dialCode)}
                    className={`ml-3 inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-sm font-extrabold transition ${
                      isCopied
                        ? "bg-emerald-600 text-white"
                        : "bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white"
                    }`}
                    title="Click to copy STD/ISD Code"
                  >
                    <span>{c.dialCode}</span>
                    <span className="text-[10px] font-sans font-bold uppercase">
                      {isCopied ? "✓ Copied" : "Copy"}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
          {filtered.length === 0 && (
            <p className="p-8 text-center text-sm text-slate-400">
              No STD/ISD calling codes found for "{query}"
            </p>
          )}
        </div>

        {/* Footer tip */}
        <div className="border-t border-slate-100 bg-slate-50 px-6 py-3 text-xs text-slate-500">
          💡 <strong>Tip:</strong> When calling internationally from a mobile phone, hold <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-slate-800">0</code> to insert <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-slate-800">+</code> followed by the STD/ISD code (e.g. <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-blue-600">+91</code> for India).
        </div>
      </div>
    </div>
  );
}
