import { useEffect, useMemo, useState } from "react";
import { WEB_STORIES, getStoryBySlug, getStoriesByCountry, getAllStories, type WebStory } from "../data/stories";
import WebStoryPlayer from "../components/WebStoryPlayer";
import JsonLd from "../components/JsonLd";
import { BLOG_AUTHOR } from "../data/blogs";
import { SITE_NAME, SITE_URL, PUBLISHER, PUBLISHER_EMAIL } from "../lib/seo";

const STORY_GROUPS = [
  { id: "us", label: "United States", flag: "🇺🇸" },
  { id: "br", label: "Brazil", flag: "🇧🇷" },
  { id: "in", label: "India", flag: "🇮🇳" },
];

/** Story cover tile — 3:4 portrait, animated shimmer */
function StoryCover({ story, onOpen }: { story: WebStory; onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="group relative aspect-[3/4] w-full overflow-hidden rounded-2xl text-left shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl"
    >
      {/* Gradient backdrop */}
      <div className={`absolute inset-0 bg-gradient-to-br ${story.coverGradient}`} />
      {/* Decorative pattern */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.13]" viewBox="0 0 300 400" preserveAspectRatio="none">
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={i} x1="0" y1={i * 34} x2="300" y2={i * 34 - 70} stroke="#fff" strokeWidth="1.5" />
        ))}
      </svg>
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/45" />

      {/* Publisher favicon — top left (AMP metadata signal) */}
      <div className="absolute left-3 top-3 flex items-center gap-2">
        <img
          src="/images/publisher-logo.png"
          alt={`${SITE_NAME} logo`}
          width={26}
          height={26}
          className="h-[26px] w-[26px] rounded-md object-cover ring-1 ring-white/30"
        />
        <span className="text-[10.5px] font-black uppercase tracking-wider text-white/90">
          Help<span className="text-blue-400">io</span>
        </span>
      </div>

      {/* Content */}
      <div className="absolute inset-x-0 bottom-0 p-4">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white backdrop-blur">
          {story.flag} {story.countryName}
        </span>
        <h3
          className="mt-2 font-[Anton,Impact,sans-serif] text-xl uppercase leading-[0.98] tracking-tight text-white"
          style={{ textShadow: "0 2px 12px rgba(0,0,0,.5)" }}
        >
          {story.title}
        </h3>
        <p className="mt-2 text-[11px] font-bold text-white/75">
          {story.pages.length} slides · {story.category}
        </p>
      </div>

      {/* Hover play badge */}
      <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 opacity-0 shadow-lg transition group-hover:opacity-100">
        <svg className="ml-0.5 h-4 w-4 text-slate-900" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </div>
    </button>
  );
}

/** ---------------- Stories index ---------------- */
export function StoriesIndexPage({ onOpenStory }: { onOpenStory: (slug: string) => void }) {
  const [filter, setFilter] = useState<string>("all");

  const list = useMemo(
    () => (filter === "all" ? getAllStories() : getStoriesByCountry(filter)),
    [filter]
  );

  return (
    <>
      {/* ===== Web Story / AMP-style structured data (helps indexing + Discover) ===== */}
      <JsonLd
        id="ld-stories-index"
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `${SITE_NAME} Web Stories`,
          url: `${SITE_URL}/#/stories`,
          description:
            "Animated, tap-through Web Stories covering emergency numbers, crisis helplines, women's safety, child protection and cyber fraud in the USA, Brazil and India.",
          numberOfItems: WEB_STORIES.length,
          itemListElement: WEB_STORIES.map((s, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${SITE_URL}/#/stories/${s.slug}`,
            name: s.title,
          })),
        }}
      />

      <div className="bg-slate-50 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-bold uppercase tracking-widest text-rose-600 ring-1 ring-rose-100">
              ▶ Web Stories
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Animated Helpline Web Stories
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Tap-through, full-screen visual stories covering the numbers that matter most —
              emergency vs crisis lines, cyber fraud, women's safety and child protection.{" "}
              {WEB_STORIES.length} stories across the USA, Brazil and India, each with 8–10 animated
              slides.
            </p>
          </div>

          {/* Filters */}
          <div className="mt-8 flex flex-wrap gap-2">
            <button
              onClick={() => setFilter("all")}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold transition ${
                filter === "all"
                  ? "border-blue-600 bg-blue-600 text-white shadow-md"
                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
              }`}
            >
              🌍 All stories <span className="rounded-full bg-white/20 px-1.5 text-xs">{WEB_STORIES.length}</span>
            </button>
            {STORY_GROUPS.map((g) => {
              const n = getStoriesByCountry(g.id).length;
              return (
                <button
                  key={g.id}
                  onClick={() => setFilter(g.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold transition ${
                    filter === g.id
                      ? "border-blue-600 bg-blue-600 text-white shadow-md"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                  }`}
                >
                  {g.flag} {g.label} <span className="rounded-full bg-white/20 px-1.5 text-xs">{n}</span>
                </button>
              );
            })}
          </div>

          {/* Grid — 3:4 portrait tiles */}
          <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {list.map((s) => (
              <StoryCover key={s.slug} story={s} onOpen={() => onOpenStory(s.slug)} />
            ))}
          </div>

          {/* How to use */}
          <div className="mt-12 grid grid-cols-1 gap-4 rounded-3xl border border-slate-200 bg-white p-6 sm:grid-cols-3 sm:p-8">
            {[
              { icon: "👆", t: "Tap to advance", d: "Tap the right side for the next slide, left side to go back." },
              { icon: "⏱️", t: "Auto-plays in 6.5s", d: "Tap and hold anywhere to pause and read at your own pace." },
              { icon: "📤", t: "Share in one tap", d: "Native share sheet, WhatsApp, Facebook, X, Telegram or copy link." },
            ].map((x) => (
              <div key={x.t} className="flex gap-3">
                <span className="text-2xl">{x.icon}</span>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">{x.t}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{x.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/** ---------------- Single story page (with AMP-style metadata) ---------------- */
export default function StoriesPage({ slug, onExit }: { slug: string | null; onExit: () => void }) {
  const story = slug ? getStoryBySlug(slug) : undefined;

  // Inject Web Story / AMP-equivalent metadata for the active story
  useEffect(() => {
    if (!story) return;
    const url = `${SITE_URL}/#/stories/${story.slug}`;
    const set = (selector: string, value: string, isProp = false) => {
      let el = document.head.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement("meta");
        const key = selector.match(/\[(.+?)\]/)?.[1] ?? "";
        const [kind, name] = key.split("=");
        el.setAttribute(kind === "meta[name" ? "name" : "property", name?.replace(/"/g, "") ?? key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", value);
      void isProp;
    };

    document.title = story.metaTitle;
    set('meta[name="description"]', story.metaDescription);
    set('meta[name="keywords"]', story.keywords.join(", "));
    set('meta[name="author"]', BLOG_AUTHOR.name);
    set('meta[property="og:type"]', "video.other");
    set('meta[property="og:title"]', story.metaTitle);
    set('meta[property="og:description"]', story.metaDescription);
    set('meta[property="og:image"]', `${SITE_URL}/images/publisher-logo.png`);
    set('meta[property="og:url"]', url);
    set('meta[name="twitter:card"]', "summary_large_image");
    set('meta[name="twitter:title"]', story.metaTitle);
    set('meta[name="twitter:description"]', story.metaDescription);
    set('meta[name="twitter:image"]', `${SITE_URL}/images/publisher-logo.png`);
    // AMP Story metadata equivalents
    set('meta[name="amp:publisher"]', PUBLISHER);
    set('meta[name="amp:publisher-logo-src"]', `${SITE_URL}/images/publisher-logo.png`);
    set('meta[name="amp:story-page-count"]', String(story.pages.length));
  }, [story]);

  if (!slug) return <StoriesIndexPage onOpenStory={(s) => (window.location.hash = `#/stories/${s}`)} />;

  if (!story) {
    return (
      <div className="bg-slate-50 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Story not found</h1>
        <button
          onClick={() => (window.location.hash = "#/stories")}
          className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white"
        >
          Browse all web stories
        </button>
      </div>
    );
  }

  return (
    <>
      {/* ===== Per-story structured data (VideoObject + CreativeWork + publisher logo) ===== */}
      <JsonLd
        id="ld-story"
        data={{
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name: story.title,
          description: story.metaDescription,
          thumbnailUrl: [`${SITE_URL}/images/publisher-logo.png`],
          uploadDate: story.datePublished,
          datePublished: story.datePublished,
          dateModified: story.dateModified,
          publisher: {
            "@type": "Organization",
            name: PUBLISHER,
            email: PUBLISHER_EMAIL,
            logo: {
              "@type": "ImageObject",
              url: `${SITE_URL}/images/publisher-logo.png`,
              width: 512,
              height: 512,
            },
          },
          author: { "@type": "Person", name: BLOG_AUTHOR.name, url: BLOG_AUTHOR.url },
          keywords: story.keywords.join(", "),
          inLanguage: story.countryId === "br" ? "pt" : "en",
          contentLocation: { "@type": "Place", name: story.countryName },
          mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/#/stories/${story.slug}` },
        }}
      />
      <JsonLd
        id="ld-story-creative"
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          headline: story.title,
          alternativeHeadline: story.kicker,
          description: story.metaDescription,
          genre: story.category,
          datePublished: story.datePublished,
          dateModified: story.dateModified,
          image: `${SITE_URL}/images/publisher-logo.png`,
          creator: { "@type": "Person", name: BLOG_AUTHOR.name },
          publisher: { "@type": "Organization", name: PUBLISHER, email: PUBLISHER_EMAIL },
          inLanguage: story.countryId === "br" ? "pt" : "en",
          spatialCoverage: { "@type": "Place", name: story.countryName },
          isAccessibleForFree: true,
        }}
      />
      <JsonLd
        id="ld-story-breadcrumb"
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Web Stories", item: `${SITE_URL}/#/stories` },
            { "@type": "ListItem", position: 3, name: story.title, item: `${SITE_URL}/#/stories/${story.slug}` },
          ],
        }}
      />

      <WebStoryPlayer story={story} onExit={onExit} />
    </>
  );
}

export { STORY_GROUPS };
