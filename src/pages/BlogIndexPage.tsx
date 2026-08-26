import { useEffect, useMemo, useState } from "react";
import { getAllBlogs, getBlogsByCountry, BLOG_AUTHOR, type BlogPost } from "../data/blogs";
import { COUNTRIES } from "../data/countries";
import JsonLd from "../components/JsonLd";
import { SITE_NAME, SITE_URL, PUBLISHER } from "../lib/seo";

/* ------------------------------------------------------------------ *
 *  Shared visual cover — unique per blog (gradient + flag + category)
 *  Used when no country photo exists, so every post has a distinct image.
 * ------------------------------------------------------------------ */
const GRADIENTS = [
  "from-rose-600 via-red-600 to-orange-600",
  "from-indigo-700 via-blue-700 to-cyan-600",
  "from-fuchsia-700 via-purple-700 to-indigo-700",
  "from-emerald-700 via-teal-700 to-cyan-700",
  "from-amber-600 via-orange-600 to-rose-600",
  "from-slate-800 via-slate-900 to-indigo-950",
];

export function BlogCover({ post, className = "" }: { post: BlogPost; className?: string }) {
  const g = GRADIENTS[Math.abs(hash(post.slug)) % GRADIENTS.length];
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${g} ${className}`}
      role="img"
      aria-label={post.imageAlt}
    >
      {/* Decorative pattern — unique per slug hash */}
      <div className="pointer-events-none absolute inset-0 opacity-25">
        <div
          className="absolute -right-10 -top-10 h-48 w-48 rounded-full blur-2xl"
          style={{ background: "radial-gradient(circle, rgba(255,255,255,.6), transparent 70%)" }}
        />
        <div
          className="absolute -bottom-14 -left-8 h-56 w-56 rounded-full blur-2xl"
          style={{ background: "radial-gradient(circle, rgba(255,255,255,.35), transparent 70%)" }}
        />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1200 630" preserveAspectRatio="none">
          {Array.from({ length: 7 }).map((_, i) => (
            <line
              key={i}
              x1="0"
              y1={90 * (i + 1)}
              x2="1200"
              y2={60 * (i + 1)}
              stroke="rgba(255,255,255,.18)"
              strokeWidth="1.5"
            />
          ))}
        </svg>
      </div>

      {/* Readable overlay content */}
      <div className="relative flex h-full flex-col justify-between p-6 sm:p-8">
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white backdrop-blur">
            {post.flag} {post.countryName}
          </span>
          <span className="rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
            {post.category}
          </span>
        </div>
        <div>
          <p className="text-4xl font-black leading-none text-white/95 sm:text-6xl">
            {post.flag}
          </p>
          <h3 className="mt-3 max-w-2xl text-lg font-extrabold leading-snug text-white drop-shadow sm:text-2xl">
            {post.title}
          </h3>
          <p className="mt-2 text-xs font-semibold text-white/85 sm:text-sm">
            {SITE_NAME} · {post.readingTime} · {post.wordCount} words
          </p>
        </div>
      </div>
    </div>
  );
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
  return h;
}

/* ------------------------------------------------------------------ *
 *  Blog index page
 * ------------------------------------------------------------------ */
export default function BlogIndexPage({
  countryId,
  onSelectCountry,
  onOpenPost,
}: {
  countryId: string;
  onSelectCountry: (id: string) => void;
  onOpenPost: (slug: string) => void;
}) {
  /** Read ?country= from the hash (e.g. #/blog?country=in) */
  const countryFromUrl = useMemo(() => {
    const m = window.location.hash.match(/[?&]country=([a-z]{2})/i);
    return m ? m[1].toLowerCase() : null;
  }, []);

  const initial = countryFromUrl && COUNTRIES.some((c) => c.id === countryFromUrl)
    ? countryFromUrl
    : countryId;

  const [filterCountry, setFilterCountry] = useState(initial);
  const [query, setQuery] = useState("");

  // Re-sync when the selected country changes (from header / footer / country picker)
  useEffect(() => {
    const m = window.location.hash.match(/[?&]country=([a-z]{2})/i);
    const fromUrl = m ? m[1].toLowerCase() : null;
    setFilterCountry(fromUrl && COUNTRIES.some((c) => c.id === fromUrl) ? fromUrl : countryId);
    setQuery("");
  }, [countryId]);

  const list = useMemo(() => {
    const base = filterCountry === "all" ? getAllBlogs() : getBlogsByCountry(filterCountry);
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.countryName.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [filterCountry, query]);

  const activeCountry = COUNTRIES.find((c) => c.id === filterCountry);

  return (
    <>
      <JsonLd
        id="ld-blog-index"
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: `${SITE_NAME} Helpline Guides`,
          url: `${SITE_URL}/#/blog`,
          description:
            "Verified, country-by-country guides to emergency numbers, crisis hotlines, women's safety, child protection and cyber crime reporting.",
          inLanguage: "en",
          author: { "@type": "Person", name: BLOG_AUTHOR.name, url: BLOG_AUTHOR.url },
          publisher: { "@type": "Organization", name: PUBLISHER, url: SITE_URL },
          blogPost: list.slice(0, 60).map((b) => ({
            "@type": "BlogPosting",
            headline: b.title,
            url: `${SITE_URL}/#/blog/${b.slug}`,
            datePublished: b.datePublished,
            dateModified: b.dateModified,
            image: `${SITE_URL}${b.image}`,
            author: { "@type": "Person", name: b.author },
          })),
        }}
      />

      <div className="bg-slate-50 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-widest text-blue-600 ring-1 ring-blue-100">
              📚 Helpline Guides &amp; Blog
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Country-by-Country Helpline Guides
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Five in-depth, verified guides for every country: emergency numbers, suicide and crisis
              hotlines, domestic violence and women's safety, child protection, and how to report cyber
              crime. Written to answer the questions people actually search for — each guide 500–800
              words with FAQ answers, key numbers and official sources.
            </p>
          </div>

          {/* Selected-country banner — shows the guides for the country the user picked */}
          {activeCountry && (
            <div className="mt-8 overflow-hidden rounded-3xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-blue-50 to-cyan-50 p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4 min-w-0">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-3xl text-white shadow-sm">
                    {activeCountry.flag}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                      5 Helpline Guides for {activeCountry.name}
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                      Emergency numbers · Crisis hotlines · Women's safety · Child protection · Cyber
                      crime reporting
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    onClick={() => setFilterCountry(activeCountry.id)}
                    className={`rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                      filterCountry === activeCountry.id
                        ? "bg-indigo-600 text-white shadow-md"
                        : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-indigo-50"
                    }`}
                  >
                    {activeCountry.flag} {activeCountry.name} only
                  </button>
                  <button
                    onClick={() => setFilterCountry("all")}
                    className={`rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                      filterCountry === "all"
                        ? "bg-indigo-600 text-white shadow-md"
                        : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-indigo-50"
                    }`}
                  >
                    🌍 All {COUNTRIES.length} countries
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <svg className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search guides… e.g. crisis, cyber crime, Gujarat"
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              />
            </div>
            <select
              value={filterCountry}
              onChange={(e) => setFilterCountry(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-800 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100 lg:w-auto"
            >
              <option value="all">🌍 All countries ({COUNTRIES.length})</option>
              {COUNTRIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.flag} {c.name} — 5 guides
                </option>
              ))}
            </select>
          </div>

          {/* Result count */}
          <p className="mt-6 text-sm font-semibold text-slate-500">
            Showing <strong className="text-slate-800">{list.length}</strong>{" "}
            {list.length === 1 ? "guide" : "guides"}
            {filterCountry === "all" ? (
              <> across all {COUNTRIES.length} countries</>
            ) : (
              <>
                {" "}
                for{" "}
                <strong className="text-indigo-700">
                  {activeCountry?.flag} {activeCountry?.name}
                </strong>
              </>
            )}
            {query.trim() && <> matching “{query.trim()}”</>}
          </p>

          {/* Grid */}
          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {list.map((p) => (
              <article
                key={p.slug}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/10"
              >
                <BlogCover post={p} className="h-44 w-full" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <span className="rounded bg-slate-100 px-2 py-0.5">{p.category}</span>
                    <span>{p.datePublished}</span>
                    <span>·</span>
                    <span>{p.readingTime}</span>
                  </div>
                  <h2 className="mt-2.5 text-base font-extrabold leading-snug text-slate-900 group-hover:text-blue-700">
                    {p.title}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3">
                    {p.excerpt}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                    <span className="text-xs font-semibold text-slate-500">
                      By {p.author}
                    </span>
                    <button
                      onClick={() => onOpenPost(p.slug)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-blue-700"
                    >
                      Read guide
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {list.length === 0 && (
            <p className="py-16 text-center text-sm text-slate-400">
              No guides matched "{query}".
            </p>
          )}

          {/* Country shortcut strip */}
          <div className="mt-14 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-lg font-extrabold text-slate-900">Jump to a country's guides</h2>
            <p className="mt-1 text-sm text-slate-500">
              Five verified guides for each of {COUNTRIES.length} countries.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {COUNTRIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    setFilterCountry(c.id);
                    onSelectCountry(c.id);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                >
                  <span>{c.flag}</span>
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
