import { useEffect, useMemo, useState } from "react";
import { categories, totalHelplines } from "./data/helplines";
import { getCountry } from "./data/countries";
import { LanguageProvider, useLanguage } from "./context/LanguageContext";
import { GeoProvider, useGeo } from "./context/GeoContext";
import Header from "./components/Header";
import GeoNotice from "./components/GeoNotice";
import Hero from "./components/Hero";
import QuickDial from "./components/QuickDial";
import CategoryNav from "./components/CategoryNav";
import CategoryOverview from "./components/CategoryOverview";
import CategorySection from "./components/CategorySection";
import ExploreCountries from "./components/ExploreCountries";
import CountryDesk from "./components/CountryDesk";
import FAQ from "./components/FAQ";
import KeywordResearch from "./components/KeywordResearch";
import About from "./components/About";
import Footer from "./components/Footer";
import FloatingUi from "./components/FloatingUi";
import EmbassyDirectory from "./components/EmbassyDirectory";
import StdCodeModal from "./components/StdCodeModal";
import UniversityDirectoryModal from "./components/UniversityDirectoryModal";
import BankDirectoryModal from "./components/BankDirectoryModal";
import FilmPermitModal from "./components/FilmPermitModal";
import BlogIndexPage from "./pages/BlogIndexPage";
import BlogPostPage from "./pages/BlogPostPage";
import StoriesPage from "./pages/StoriesPage";
import { getAllBlogs } from "./data/blogs";
import { COUNTRIES } from "./data/countries";
import JsonLd from "./components/JsonLd";
import { buildCountrySchema, buildFaqSchema, buildHelplinesItemList, buildOrganizationSchema, buildWebSiteSchema, SITE_NAME, SITE_URL } from "./lib/seo";
import AboutPage from "./pages/AboutPage";
import TermsPage from "./pages/TermsPage";
import ContactPage from "./pages/ContactPage";
import DisclaimerPage from "./pages/DisclaimerPage";
import PrivacyPage from "./pages/PrivacyPage";
import CookiesPage from "./pages/CookiesPage";
import SitemapPage from "./pages/SitemapPage";

function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  if (hash.startsWith("#/blog/")) {
    return `blog:${hash.slice("#/blog/".length).replace(/\/$/, "")}`;
  }
  if (hash.startsWith("#/blog")) return "blog";
  if (hash.startsWith("#/stories/")) {
    return `story:${hash.slice("#/stories/".length).replace(/\/$/, "")}`;
  }
  if (hash.startsWith("#/stories")) return "stories";
  return hash.startsWith("#/") ? hash.slice(2).replace(/\/$/, "") : "home";
}

function PageFrame({ children, countryId, pickerOpen, onOpenPicker, onClosePicker, onOpenStdCodes, onOpenUniversities, onOpenBanks, onOpenFilmPermits, onNavigate, onSelectCountry }: {
  children: React.ReactNode;
  countryId: string;
  pickerOpen: boolean;
  onOpenPicker: () => void;
  onClosePicker: () => void;
  onOpenStdCodes: () => void;
  onOpenUniversities: () => void;
  onOpenBanks: () => void;
  onOpenFilmPermits: () => void;
  onNavigate: (r: string) => void;
  onSelectCountry: (id: string) => void;
}) {
  return (
    <div className="min-h-screen bg-slate-50 font-sans antialiased">
      <Header
        route="page"
        countryId={countryId}
        pickerOpen={pickerOpen}
        onOpenPicker={onOpenPicker}
        onClosePicker={onClosePicker}
        onOpenStdCodes={onOpenStdCodes}
        onOpenUniversities={onOpenUniversities}
        onOpenBanks={onOpenBanks}
        onOpenFilmPermits={onOpenFilmPermits}
        onNavigate={onNavigate}
        onSelectCountry={onSelectCountry}
      />
      {children}
      <Footer onNavigate={onNavigate} countryId={countryId} />
      <FloatingUi route="page" currentUrl={window.location.href} onGoHome={() => onNavigate("")} />
    </div>
  );
}

function Shell() {
  const route = useHashRoute();
  const { t, lang } = useLanguage();
  const { countryId, setCountryId } = useGeo();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [pickerOpen, setPickerOpen] = useState(false);
  const [stdModalOpen, setStdModalOpen] = useState(false);
  const [uniModalOpen, setUniModalOpen] = useState(false);
  const [bankModalOpen, setBankModalOpen] = useState(false);
  const [filmModalOpen, setFilmModalOpen] = useState(false);

  const country = getCountry(countryId);

  const navigate = (r: string) => (window.location.hash = r ? `#/${r}` : "#/");

  const selectCountry = (id: string) => {
    setCountryId(id);
    setQuery("");
    setActiveCategory(null);
    setPickerOpen(false);
    // After render, scroll to the desk
    setTimeout(() => {
      if (id !== "us") document.getElementById("country-desk")?.scrollIntoView({ behavior: "smooth" });
    }, 80);
  };

  // Scroll to top on page change
  useEffect(() => {
    if (route !== "home") window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [route]);

  // Dynamic <title> for SEO (per country + language)
  useEffect(() => {
    // Blog post pages: pull the exact article title/description for rich SERP + Discover display
    if (route.startsWith("blog:")) {
      const slug = route.slice("blog:".length);
      const p = getAllBlogs().find((b) => b.slug === slug);
      if (p) {
        document.title = p.metaTitle;
        setMeta('meta[name="description"]', p.metaDescription);
        setMeta('meta[name="keywords"]', p.keywords.join(", "));
        setMeta('meta[name="author"]', p.author);
        setMeta('meta[name="article:published_time"]', p.datePublished, true);
        setMeta('meta[name="article:modified_time"]', p.dateModified, true);
        setMeta('meta[name="article:section"]', p.category, true);
        setMeta('meta[property="og:type"]', "article", true);
        setMeta('meta[property="og:title"]', p.metaTitle, true);
        setMeta('meta[property="og:description"]', p.metaDescription, true);
        setMeta('meta[property="og:image"]', `${SITE_URL}${p.image}`, true);
        setMeta('meta[name="twitter:title"]', p.metaTitle, true);
        setMeta('meta[name="twitter:description"]', p.metaDescription, true);
        setMeta('meta[name="twitter:image"]', `${SITE_URL}${p.image}`, true);
      }
      return;
    }
    if (route === "blog") {
      document.title = `Helpline Guides by Country — Emergency, Crisis & Fraud Help | ${SITE_NAME}`;
      setMeta('meta[name="description"]', `Verified helpline guides for ${COUNTRIES.length} countries: emergency numbers, suicide & crisis hotlines, domestic violence helplines, child protection and cyber crime reporting. 500–800 word in-depth guides.`);
      setMeta('meta[property="og:title"]', `Helpline Guides by Country | ${SITE_NAME}`, true);
      setMeta('meta[property="og:type"]', "website", true);
      return;
    }
    if (route !== "home") {
      document.title = `${route === "about" ? t.aboutUs : route === "contact" ? t.contactUs : SITE_NAME} | ${SITE_NAME}`;
      return;
    }
    document.title =
      countryId === "us"
        ? `${SITE_NAME} — Global Helpline Directory: Crisis, Suicide & Support Hotlines`
        : `${country.name} Helplines — Emergency Numbers & Support Lines | ${SITE_NAME}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, countryId, lang]);

  /** Safely set a <meta> value (creating it if needed). `prop` switches to a property tag. */
  function setMeta(selector: string, content: string, isProp = false) {
    const attr = isProp ? "property" : "name";
    const key = selector.match(/\[(.+?)\]/)?.[1] ?? "";
    let el = document.head.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement("meta");
      const [kind, name] = key.split("=");
      el.setAttribute(kind === "meta[name" ? "name" : "property", name?.replace(/"/g, "") ?? key);
      document.head.appendChild(el);
    }
    el.setAttribute(attr === "property" ? "content" : "content", content);
    el.setAttribute("content", content);
  }

  // Meta description per country
  useEffect(() => {
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute(
      "content",
      countryId === "us"
        ? "Helpio — free global helpline directory. 988 Suicide & Crisis Lifeline, domestic violence, addiction, veterans, LGBTQ+, seniors & more across 50+ countries. Free, confidential, 24/7."
        : `Verified emergency numbers and helplines in ${country.name} — crisis, domestic violence, children, addiction & more. Free & confidential support.`
    );
  }, [countryId, lang, country.name]);

  const normalized = query.trim().toLowerCase();
  const tokens = useMemo(() => normalized.split(/\s+/).filter(Boolean), [normalized]);
  const matchesHelpline = (h: any, cat: any) => {
    if (!normalized) return true;
    const haystack = `${h.name} ${h.org ?? ""} ${h.description} ${h.phone ?? ""} ${h.text ?? ""} ${h.email ?? ""} ${cat.name} ${cat.shortName}`.toLowerCase();
    if (haystack.includes(normalized)) return true;
    return tokens.some((tok) => tok.length >= 2 && haystack.includes(tok));
  };

  const filteredCategories = useMemo(() => {
    if (!normalized && !activeCategory) return categories;
    return categories
      .map((cat) => {
        if (activeCategory && cat.id !== activeCategory) return { ...cat, helplines: [] };
        if (!normalized) return cat;
        return {
          ...cat,
          helplines: cat.helplines.filter((h) => matchesHelpline(h, cat)),
        };
      })
      .filter((cat) => cat.helplines.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalized, activeCategory]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    categories.forEach((cat) => {
      c[cat.id] = normalized
        ? cat.helplines.filter((h) => matchesHelpline(h, cat)).length
        : cat.helplines.length;
    });
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalized]);

  const visibleCount = filteredCategories.reduce((sum, c) => sum + c.helplines.length, 0);

  const handleQuickSearch = (q: string) => {
    setActiveCategory(null);
    setQuery(q);
    document.getElementById("categories")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSelectCategory = (id: string | null) => {
    setActiveCategory(id);
    setQuery("");
    if (id) {
      setTimeout(() => document.getElementById(`cat-${id}`)?.scrollIntoView({ behavior: "smooth" }), 60);
    } else {
      document.getElementById("categories")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const toggleExpanded = (id: string) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleOverviewNavigate = (id: string) =>
    document.getElementById(`cat-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const goToSection = (id: string) => {
    if (countryId !== "us") {
      setCountryId("us");
    }
    if (route !== "home") {
      navigate("");
      setTimeout(() => document.getElementById(`cat-${id}`)?.scrollIntoView({ behavior: "smooth" }), 120);
    } else {
      setTimeout(() => document.getElementById(`cat-${id}`)?.scrollIntoView({ behavior: "smooth" }), 60);
    }
  };

  const openPicker = () => setPickerOpen(true);
  const closePicker = () => setPickerOpen(false);

  // ----- Legal / page routes -----
  const frame = (children: React.ReactNode) => (
    <PageFrame
      countryId={countryId}
      pickerOpen={pickerOpen}
      onOpenPicker={openPicker}
      onClosePicker={closePicker}
      onOpenStdCodes={() => setStdModalOpen(true)}
      onOpenUniversities={() => setUniModalOpen(true)}
      onOpenBanks={() => setBankModalOpen(true)}
      onOpenFilmPermits={() => setFilmModalOpen(true)}
      onNavigate={navigate}
      onSelectCountry={selectCountry}
    >
      {children}
      <StdCodeModal
        open={stdModalOpen}
        onClose={() => setStdModalOpen(false)}
        onSelectCountry={selectCountry}
      />
      <UniversityDirectoryModal
        open={uniModalOpen}
        countryId={countryId}
        onClose={() => setUniModalOpen(false)}
        onSelectCountryId={selectCountry}
      />
      <BankDirectoryModal
        open={bankModalOpen}
        countryId={countryId}
        onClose={() => setBankModalOpen(false)}
        onSelectCountryId={selectCountry}
      />
      <FilmPermitModal
        open={filmModalOpen}
        countryId={countryId}
        onClose={() => setFilmModalOpen(false)}
        onSelectCountryId={selectCountry}
      />
    </PageFrame>
  );

  if (route === "about") return frame(<AboutPage />);
  if (route === "terms") return frame(<TermsPage />);
  if (route === "contact") return frame(<ContactPage />);
  if (route === "disclaimer") return frame(<DisclaimerPage />);
  if (route === "privacy") return frame(<PrivacyPage />);
  if (route === "cookies") return frame(<CookiesPage />);
  if (route === "sitemap") return frame(<SitemapPage onNavigate={navigate} onGoToSection={goToSection} />);

  // ----- Blog routes -----
  const openBlogPost = (slug: string) => (window.location.hash = `#/blog/${slug}`);
  if (route === "blog") {
    return frame(
      <BlogIndexPage countryId={countryId} onSelectCountry={selectCountry} onOpenPost={openBlogPost} />
    );
  }
  if (route.startsWith("blog:")) {
    const slug = route.slice("blog:".length);
    return frame(<BlogPostPage slug={slug} onOpenPost={openBlogPost} />);
  }

  // ----- Web Stories routes -----
  const exitStory = () => (window.location.hash = "#/stories");
  if (route === "stories") {
    return frame(<StoriesPage slug={null} onExit={exitStory} />);
  }
  if (route.startsWith("story:")) {
    const slug = route.slice("story:".length);
    return frame(<StoriesPage slug={slug} onExit={exitStory} />);
  }

  // ----- Home -----
  return (
    <div id="top" className="min-h-screen bg-slate-50 font-sans antialiased">
      {/* Structured data for SEO / AEO / GEO / LLM */}
      <JsonLd id="ld-website" data={buildWebSiteSchema()} />
      <JsonLd id="ld-org" data={buildOrganizationSchema()} />
      <JsonLd id="ld-faq" data={buildFaqSchema(t)} />
      <JsonLd id="ld-list" data={buildHelplinesItemList()} />
      {countryId !== "us" && buildCountrySchema(countryId) && (
        <JsonLd id="ld-country" data={buildCountrySchema(countryId)!} />
      )}

      <Header
        route="home"
        countryId={countryId}
        pickerOpen={pickerOpen}
        onOpenPicker={openPicker}
        onClosePicker={closePicker}
        onOpenStdCodes={() => setStdModalOpen(true)}
        onOpenUniversities={() => setUniModalOpen(true)}
        onOpenBanks={() => setBankModalOpen(true)}
        onOpenFilmPermits={() => setFilmModalOpen(true)}
        onNavigate={navigate}
        onSelectCountry={selectCountry}
      />

      {/* Auto geo-detection notice */}
      <GeoNotice onOpenPicker={openPicker} />

      {countryId === "us" ? (
        <>
          <Hero query={query} onQueryChange={setQuery} onQuickSearch={handleQuickSearch} />
          <QuickDial country={country} />

          {/* Quick Film Permits, Bank & University Directory Banner Buttons */}
          <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {/* Film Permits Banner */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-50 via-red-50 to-pink-50 p-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-xl text-white shadow-sm">
                    🎬
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-extrabold text-slate-900">
                      Film &amp; Video Shooting Permits
                    </h3>
                    <p className="truncate text-xs text-slate-600">
                      State-by-state authorities, emails &amp; online single window.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setFilmModalOpen(true)}
                  className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-rose-300 shadow-md transition hover:bg-slate-800"
                >
                  Permits →
                </button>
              </div>

              {/* Banks Banner */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50 to-green-50 p-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-xl text-white shadow-sm">
                    🏦
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-extrabold text-slate-900">
                      Major Banks &amp; Branches
                    </h3>
                    <p className="truncate text-xs text-slate-600">
                      Main Branch, City, Helplines &amp; 24/7 Card Hotlines.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setBankModalOpen(true)}
                  className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-emerald-300 shadow-md transition hover:bg-slate-800"
                >
                  Banks →
                </button>
              </div>

              {/* Universities Banner */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 p-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-xl text-white shadow-sm">
                    🎓
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-extrabold text-slate-900">
                      100+ Universities
                    </h3>
                    <p className="truncate text-xs text-slate-600">
                      City, State, Contact Phone, Email &amp; Website.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setUniModalOpen(true)}
                  className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-amber-300 shadow-md transition hover:bg-slate-800"
                >
                  Universities →
                </button>
              </div>
            </div>

            {/* Blog / Guides Banner */}
            <button
              onClick={() => (window.location.hash = "#/blog")}
              className="mt-3.5 flex w-full items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-blue-50 to-cyan-50 p-5 text-left transition hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-2xl text-white shadow-sm">
                  📚
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
                    {COUNTRIES.length * 5} Helpline Guides — 5 In-Depth Articles for Every Country
                  </h3>
                  <p className="text-xs text-slate-600">
                    Emergency numbers, crisis hotlines, women's safety, child protection &amp; cyber crime reporting — 500–800 words each, with FAQs and official sources.
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-indigo-300 shadow-md transition hover:bg-slate-800">
                Read the guides →
              </span>
            </button>

            {/* Web Stories Banner */}
            <button
              onClick={() => (window.location.hash = "#/stories")}
              className="mt-3.5 flex w-full items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-50 via-red-50 to-orange-50 p-5 text-left transition hover:border-rose-300 hover:shadow-md"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-2xl text-white shadow-sm">
                  ▶
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
                    Animated Web Stories — USA, Brazil &amp; India
                  </h3>
                  <p className="text-xs text-slate-600">
                    Tap-through visual stories: 911 vs 988, Digital Arrest scam, CVV 188, Pix scams, Tele-MANAS &amp; railway safety.
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-rose-300 shadow-md transition hover:bg-slate-800">
                Watch stories →
              </span>
            </button>
          </div>

          <main id="categories" className="scroll-mt-32">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col items-start justify-between gap-3 pb-6 pt-12 sm:flex-row sm:items-end">
                <div>
                  <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-widest text-blue-600 ring-1 ring-blue-100">
                    {t.dirBadge}
                  </span>
                  <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                    {activeCategory ? categories.find((c) => c.id === activeCategory)?.name : t.browseAll}
                  </h1>
                </div>
                <p className="text-sm font-medium text-slate-500">
                  {normalized ? (
                    <>
                      <span className="font-bold text-slate-800">{visibleCount}</span> {t.resultsFor}{" "}
                      <span className="font-bold text-blue-600">“{query.trim()}”</span>
                    </>
                  ) : (
                    <>
                      <span className="font-bold text-slate-800">{totalHelplines}</span> {t.verified}{" "}
                      <span className="font-bold text-slate-800">{categories.length}</span> {t.sCategories.toLowerCase()}
                    </>
                  )}
                </p>
              </div>
            </div>

            <CategoryNav active={activeCategory} onSelect={handleSelectCategory} counts={counts} visibleCount={visibleCount} />

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
              {filteredCategories.length === 0 ? (
                <div className="mx-auto max-w-md rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-3xl">🔍</div>
                  <h3 className="mt-4 text-lg font-extrabold text-slate-900">{t.noResTitle}</h3>
                  <p className="mt-2 text-sm text-slate-500">{t.noResDesc}</p>
                  <button
                    onClick={() => { setQuery(""); setActiveCategory(null); }}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700"
                  >
                    {t.clear}
                  </button>
                </div>
              ) : (
                <div className="space-y-14">
                  {!normalized && !activeCategory && (
                    <div>
                      <div className="mb-5 flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-xl">🗂️</span>
                        <div>
                          <h2 className="text-lg font-extrabold tracking-tight text-slate-900">{t.jumpTitle}</h2>
                          <p className="text-sm text-slate-500">{t.jumpDesc}</p>
                        </div>
                      </div>
                      <CategoryOverview onNavigate={handleOverviewNavigate} />
                    </div>
                  )}
                  {filteredCategories.map((cat) => (
                    <CategorySection key={cat.id} category={cat} isExpanded={!!expanded[cat.id]} onToggle={toggleExpanded} />
                  ))}
                </div>
              )}
            </div>
            {/* Foreign Embassies & Consulates located in USA */}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <EmbassyDirectory country={country} />
            </div>
          </main>
        </>
      ) : (
        <>
          <Hero query={query} onQueryChange={setQuery} onQuickSearch={handleQuickSearch} />
          <QuickDial country={country} />
          <CountryDesk
            country={country}
            query={query}
            onQueryChange={setQuery}
            onOpenFilmPermits={() => setFilmModalOpen(true)}
            onOpenUniversities={() => setUniModalOpen(true)}
            onOpenBanks={() => setBankModalOpen(true)}
            onBackToUs={() => selectCountry("us")}
          />
        </>
      )}

      <ExploreCountries currentId={countryId} onSelect={selectCountry} />
      <FAQ />
      <KeywordResearch />
      <About />
      <Footer onNavigate={navigate} countryId={countryId} />
      <FloatingUi route={route} currentUrl={window.location.href} onGoHome={() => navigate("")} />
      <StdCodeModal
        open={stdModalOpen}
        onClose={() => setStdModalOpen(false)}
        onSelectCountry={selectCountry}
      />
      <UniversityDirectoryModal
        open={uniModalOpen}
        countryId={countryId}
        onClose={() => setUniModalOpen(false)}
        onSelectCountryId={selectCountry}
      />
      <BankDirectoryModal
        open={bankModalOpen}
        countryId={countryId}
        onClose={() => setBankModalOpen(false)}
        onSelectCountryId={selectCountry}
      />
      <FilmPermitModal
        open={filmModalOpen}
        countryId={countryId}
        onClose={() => setFilmModalOpen(false)}
        onSelectCountryId={selectCountry}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <GeoProvider>
        <Shell />
      </GeoProvider>
    </LanguageProvider>
  );
}
