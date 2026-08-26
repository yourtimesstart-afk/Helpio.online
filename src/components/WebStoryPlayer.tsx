import { useCallback, useEffect, useRef, useState } from "react";
import type { StorySlide, WebStory } from "../data/stories";
import { SITE_NAME } from "../lib/seo";

/* ------------------------------------------------------------------ *
 *  Font stack per slide style
 * ------------------------------------------------------------------ */
const FONT_CLASS: Record<string, string> = {
  display: "font-[Anton,Impact,sans-serif] tracking-tight uppercase leading-[0.95]",
  condensed: "font-[Oswald,'Bebas_Neue',Impact,sans-serif] uppercase tracking-wide leading-[1.05]",
  serif: "font-[Playfair_Display,Georgia,serif] leading-tight",
  sans: "font-['Inter',system-ui,sans-serif] font-extrabold leading-tight",
  mono: "font-['Space_Grotesk','Courier_New',monospace] font-black tracking-tight",
};

const ANIM_CLASS: Record<string, string> = {
  "fade-up": "animate-[wsFadeUp_.75s_cubic-bezier(.16,1,.3,1)_both]",
  "slide-left": "animate-[wsSlideLeft_.7s_cubic-bezier(.16,1,.3,1)_both]",
  zoom: "animate-[wsZoom_.8s_cubic-bezier(.16,1,.3,1)_both]",
  type: "animate-[wsFadeUp_.75s_ease-out_both]",
  flip: "animate-[wsFlip_.8s_cubic-bezier(.16,1,.3,1)_both]",
  bounce: "animate-[wsBounce_.9s_cubic-bezier(.34,1.56,.64,1)_both]",
};

/* ------------------------------------------------------------------ *
 *  Decorative slide background (pure CSS/SVG — fast, no image weight)
 * ------------------------------------------------------------------ */
function SlideBackdrop({ slide, index }: { slide: StorySlide; index: number }) {
  const variant = index % 4;
  return (
    <>
      <div className={`absolute inset-0 bg-gradient-to-br ${slide.bg}`} />
      {/* Animated glow orbs */}
      <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl animate-[wsFloat_9s_ease-in-out_infinite]" />
      <div className="absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-white/10 blur-3xl animate-[wsFloat_11s_ease-in-out_infinite_reverse]" />
      {/* Variant line patterns */}
      {variant === 0 && (
        <svg className="absolute inset-0 h-full w-full opacity-[0.13]" viewBox="0 0 400 700" preserveAspectRatio="none">
          {Array.from({ length: 22 }).map((_, i) => (
            <line key={i} x1="0" y1={i * 32} x2="400" y2={i * 32 - 90} stroke="#fff" strokeWidth="1.5" />
          ))}
        </svg>
      )}
      {variant === 1 && (
        <svg className="absolute inset-0 h-full w-full opacity-[0.12]" viewBox="0 0 400 700" preserveAspectRatio="none">
          {Array.from({ length: 9 }).map((_, i) => (
            <circle key={i} cx="360" cy={80 + i * 72} r={40 + i * 16} fill="none" stroke="#fff" strokeWidth="1.5" />
          ))}
        </svg>
      )}
      {variant === 2 && (
        <div
          className="absolute inset-0 opacity-[0.13]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(135deg, rgba(255,255,255,.9) 0 1px, transparent 1px 22px)",
          }}
        />
      )}
      {variant === 3 && (
        <svg className="absolute inset-0 h-full w-full opacity-[0.11]" viewBox="0 0 400 700" preserveAspectRatio="none">
          {Array.from({ length: 14 }).map((_, i) => (
            <rect
              key={i}
              x={(i * 61) % 360}
              y={(i * 97) % 640}
              width="70"
              height="70"
              fill="none"
              stroke="#fff"
              strokeWidth="1.5"
              transform={`rotate(${i * 12} 200 350)`}
            />
          ))}
        </svg>
      )}
      {/* Vignette for text legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/55" />
    </>
  );
}

/* ------------------------------------------------------------------ *
 *  One slide
 * ------------------------------------------------------------------ */
function Slide({
  slide,
  index,
  accent,
  onExitCta,
}: {
  slide: StorySlide;
  index: number;
  accent: string;
  onExitCta?: () => void;
}) {
  const font = FONT_CLASS[slide.font ?? "display"] ?? FONT_CLASS.display;
  const anim = ANIM_CLASS[slide.anim ?? "fade-up"] ?? ANIM_CLASS["fade-up"];
  const centered = slide.align === "center";

  return (
    <div className="absolute inset-0 overflow-hidden">
      <SlideBackdrop slide={slide} index={index} />

      <div
        className={`relative flex h-full flex-col justify-end px-7 pb-16 ${centered ? "items-center text-center" : "items-start"}`}
      >
        {/* Kicker */}
        {slide.kicker && (
          <span
            key={`k-${index}`}
            className={`${anim} mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-black uppercase tracking-[0.15em] text-white backdrop-blur-sm`}
          >
            {slide.kicker}
          </span>
        )}

        {/* Big statistic */}
        {slide.stat && (
          <div key={`s-${index}`} className={`${anim} mb-3`}>
            <span
              className={`block text-[3.2rem] font-black leading-none text-white sm:text-[4rem] ${accent}`}
              style={{ textShadow: "0 4px 24px rgba(0,0,0,.55)" }}
            >
              {slide.stat}
            </span>
            {slide.statLabel && (
              <span className="mt-1.5 block text-[13px] font-bold uppercase tracking-wider text-white/85">
                {slide.statLabel}
              </span>
            )}
          </div>
        )}

        {/* Title */}
        {slide.title && (
          <h2
            key={`t-${index}`}
            className={`${anim} ${font} text-[2.05rem] text-white sm:text-[2.6rem]`}
            style={{ textShadow: "0 3px 18px rgba(0,0,0,.5)" }}
          >
            {slide.title.split("\n").map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h2>
        )}

        {/* Body */}
        {slide.body && (
          <p
            key={`b-${index}`}
            className={`${anim} mt-3 max-w-[34ch] text-[15px] leading-relaxed text-white/90`}
          >
            {slide.body}
          </p>
        )}

        {/* Bullet list */}
        {slide.list && (
          <ul key={`l-${index}`} className="mt-4 w-full max-w-[36ch] space-y-2.5">
            {slide.list.map((li, i) => (
              <li
                key={i}
                className="animate-[wsSlideLeft_.6s_cubic-bezier(.16,1,.3,1)_both] flex gap-2.5 rounded-xl bg-white/10 px-3.5 py-2.5 text-[13.5px] font-semibold leading-snug text-white backdrop-blur-sm"
                style={{ animationDelay: `${0.15 + i * 0.12}s` }}
              >
                <span className={`mt-0.5 shrink-0 font-black ${accent}`}>▸</span>
                <span>{li}</span>
              </li>
            ))}
          </ul>
        )}

        {/* CTA */}
        {slide.cta && (
          <a
            key={`c-${index}`}
            href={slide.cta.href}
            target={slide.cta.href.startsWith("http") ? "_blank" : undefined}
            rel={slide.cta.href.startsWith("http") ? "noopener noreferrer" : undefined}
            onClick={(e) => {
              // Route the website-finale CTA internally instead of opening a new tab
              if (slide.cta?.href === "https://www.helpio.online/") {
                e.preventDefault();
                window.location.hash = "#/";
                onExitCta?.();
              }
            }}
            className={`${anim} mt-5 inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-black text-slate-900 shadow-xl transition active:scale-95`}
          >
            {slide.cta.label}
            <span aria-hidden>→</span>
          </a>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 *  Web Story Player
 *  Full-screen vertical deck, tap/swipe navigation, progress bars,
 *  publisher favicon + wordmark pinned to the header (left side).
 * ------------------------------------------------------------------ */
export default function WebStoryPlayer({
  story,
  onExit,
}: {
  story: WebStory;
  onExit: () => void;
}) {
  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const touchX = useRef<number | null>(null);
  const total = story.pages.length;
  const DURATION = 6500;

  const next = useCallback(() => setPage((p) => Math.min(p + 1, total - 1)), [total]);
  const prev = useCallback(() => setPage((p) => Math.max(p - 1, 0)), []);
  const isLast = page === total - 1;

  // Auto-advance
  useEffect(() => {
    if (paused || showShare) return;
    const t = setTimeout(() => {
      if (page < total - 1) setPage((p) => p + 1);
    }, DURATION);
    return () => clearTimeout(t);
  }, [page, paused, showShare, total]);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "Escape") onExit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, onExit]);

  // Lock body scroll while the story is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const shareStory = async () => {
    const url = `${window.location.origin}${window.location.pathname}#/stories/${story.slug}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: story.title, text: story.metaDescription, url });
        return;
      } catch {
        /* fall through to panel */
      }
    }
    setShowShare(true);
  };

  const copyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}#/stories/${story.slug}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const shareTargets = [
    { label: "WhatsApp", color: "bg-[#25D366]", href: `https://wa.me/?text=${encodeURIComponent(`${story.title} ${window.location.origin}${window.location.pathname}#/stories/${story.slug}`)}` },
    { label: "Facebook", color: "bg-[#1877F2]", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${window.location.origin}${window.location.pathname}#/stories/${story.slug}`)}` },
    { label: "X / Twitter", color: "bg-slate-900", href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(story.title)}&url=${encodeURIComponent(`${window.location.origin}${window.location.pathname}#/stories/${story.slug}`)}` },
    { label: "Telegram", color: "bg-[#229ED9]", href: `https://t.me/share/url?url=${encodeURIComponent(`${window.location.origin}${window.location.pathname}#/stories/${story.slug}`)}&text=${encodeURIComponent(story.title)}` },
  ];

  return (
    <div className="fixed inset-0 z-[100] bg-black">
      {/* ===== Story stage — 9:16, centred on desktop ===== */}
      <div className="flex h-full w-full items-center justify-center">
        <div
          className="relative h-full w-full max-w-[520px] overflow-hidden bg-slate-950 sm:h-[min(100dvh,900px)] sm:rounded-3xl sm:shadow-2xl"
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
            setPaused(true);
          }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 45) (dx < 0 ? next : prev)();
            touchX.current = null;
            setPaused(false);
          }}
        >
          {/* Slides */}
          {story.pages.map((s, i) => (
            <div
              key={i}
              className={`absolute inset-0 transition-opacity duration-500 ${i === page ? "opacity-100" : "pointer-events-none opacity-0"}`}
            >
              {i === page && (
                <Slide slide={s} index={i} accent={story.accentText} onExitCta={onExit} />
              )}
            </div>
          ))}

          {/* Tap zones (desktop + mobile tap navigation) */}
          <button
            aria-label="Previous slide"
            onClick={prev}
            className="absolute left-0 top-0 z-20 h-full w-[28%] cursor-w-resize"
          />
          <button
            aria-label="Next slide"
            onClick={next}
            className="absolute right-0 top-0 z-20 h-full w-[28%] cursor-e-resize"
          />

          {/* ===== HEADER — publisher favicon + wordmark, pinned left ===== */}
          <header className="absolute inset-x-0 top-0 z-30">
            {/* Progress bars */}
            <div className="flex gap-1 px-3 pt-3">
              {story.pages.map((_, i) => (
                <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
                  <span
                    className="block h-full rounded-full bg-white"
                    style={{
                      width: i < page ? "100%" : i === page ? "100%" : "0%",
                      transition: i === page ? `width ${DURATION}ms linear` : "none",
                      animation: i === page && !paused && !showShare ? `wsProgress ${DURATION}ms linear both` : undefined,
                    }}
                  />
                </span>
              ))}
            </div>

            {/* Publisher row — favicon left */}
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                {/* Favicon / publisher logo — tap to go to the main page (home) */}
                <a
                  href="#/"
                  onClick={(e) => {
                    e.preventDefault();
                    window.location.hash = "#/";
                    onExit();
                  }}
                  className="group relative shrink-0 rounded-lg ring-1 ring-white/25 transition hover:ring-white/60"
                  title={`Go to ${SITE_NAME} home page`}
                  aria-label={`Go to ${SITE_NAME} home page`}
                >
                  <img
                    src="/images/publisher-logo.png"
                    alt={`${SITE_NAME} publisher logo — go to home page`}
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-lg object-cover transition group-active:scale-95"
                  />
                  {/* Home affordance badge on hover */}
                  <span className="pointer-events-none absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[8px] text-slate-900 opacity-0 shadow transition group-hover:opacity-100">
                    🏠
                  </span>
                </a>

                {/* Wordmark — also clickable to home */}
                <a
                  href="#/"
                  onClick={(e) => {
                    e.preventDefault();
                    window.location.hash = "#/";
                    onExit();
                  }}
                  className="min-w-0 leading-tight transition hover:opacity-80"
                  title={`Go to ${SITE_NAME} home page`}
                >
                  <p className="truncate text-[13px] font-black tracking-tight text-white">
                    Help<span className="text-blue-400">io</span>
                  </p>
                  <p className="truncate text-[10.5px] font-semibold uppercase tracking-wider text-white/65">
                    {story.flag} {story.countryName} · Web Story
                  </p>
                </a>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Play" : "Pause"}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25"
                >
                  {paused ? (
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                  ) : (
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
                  )}
                </button>
                <button
                  onClick={shareStory}
                  aria-label="Share this story"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                    <path d="m8.6 13.5 6.8 4M15.4 6.7l-6.8 4" />
                  </svg>
                </button>
                <button
                  onClick={onExit}
                  aria-label="Close story"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </header>

          {/* Hold-to-read hint */}
          <button
            onPointerDown={() => setPaused(true)}
            onPointerUp={() => setPaused(false)}
            aria-label="Hold to pause"
            className="absolute inset-0 z-10"
          />

          {/* Slide counter + Visit Website link */}
          <div className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2">
            <span className="rounded-full bg-black/45 px-3 py-1 text-[11px] font-bold text-white/80 backdrop-blur">
              {page + 1} / {total}
            </span>
            <a
              href="https://www.helpio.online/"
              onClick={(e) => {
                // Internal app: route to home instead of a hard external reload
                e.preventDefault();
                window.location.hash = "#/";
                onExit();
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-black backdrop-blur transition ${
                isLast
                  ? "bg-white text-slate-900 shadow-lg"
                  : "bg-black/45 text-white/80 hover:bg-black/65"
              }`}
            >
              🌐 helpio.online
            </a>
          </div>
        </div>
      </div>

      {/* Share sheet */}
      {showShare && (
        <div className="fixed inset-0 z-[110] flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-white p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Share this Web Story</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {story.flag} {story.countryName} · {total} slides
                </p>
              </div>
              <button
                onClick={() => setShowShare(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"
                aria-label="Close"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {shareTargets.map((t) => (
                <a
                  key={t.label}
                  href={t.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                >
                  <span className={`flex h-8 w-8 items-center justify-center rounded-lg text-white ${t.color}`}>
                    {t.label[0]}
                  </span>
                  {t.label}
                </a>
              ))}
            </div>
            <button
              onClick={copyLink}
              className="mt-3 w-full rounded-xl bg-blue-600 py-3 text-sm font-extrabold text-white transition hover:bg-blue-700"
            >
              {copied ? "✓ Link copied!" : "Copy story link"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
