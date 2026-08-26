import { getAllBlogs, getBlogBySlug, getBlogsByCountry, BLOG_AUTHOR, type BlogPost } from "../data/blogs";
import JsonLd from "../components/JsonLd";
import { BlogCover } from "./BlogIndexPage";
import { SITE_URL, PUBLISHER, PUBLISHER_EMAIL } from "../lib/seo";

interface Props {
  slug: string;
  onOpenPost: (slug: string) => void;
}

export default function BlogPostPage({ slug, onOpenPost }: Props) {
  const post = getBlogBySlug(slug);

  if (!post) {
    return (
      <div className="bg-slate-50 py-20">
        <div className="mx-auto max-w-xl px-4 text-center">
          <h1 className="text-2xl font-extrabold text-slate-900">Guide not found</h1>
          <p className="mt-2 text-sm text-slate-500">
            The guide you're looking for may have been renamed. Browse all helpline guides instead.
          </p>
        </div>
      </div>
    );
  }

  const related = getBlogsByCountry(post.countryId).filter((b) => b.slug !== post.slug);
  const canonical = `${SITE_URL}/#/blog/${post.slug}`;

  return (
    <>
      {/* ===== Article schema (Google Discover / Top Stories / AI citation) ===== */}
      <JsonLd
        id="ld-article"
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          alternativeHeadline: post.metaDescription,
          description: post.metaDescription,
          image: {
            "@type": "ImageObject",
            url: `${SITE_URL}${post.image}`,
            width: 1200,
            height: 675,
            caption: post.imageAlt,
          },
          datePublished: post.datePublished,
          dateModified: post.dateModified,
          wordCount: post.wordCount,
          inLanguage: "en",
          keywords: post.keywords.join(", "),
          articleSection: post.category,
          mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
          author: {
            "@type": "Person",
            name: BLOG_AUTHOR.name,
            jobTitle: BLOG_AUTHOR.role,
            email: PUBLISHER_EMAIL,
            url: BLOG_AUTHOR.url,
            worksFor: { "@type": "Organization", name: PUBLISHER },
          },
          publisher: {
            "@type": "Organization",
            name: PUBLISHER,
            url: SITE_URL,
            email: PUBLISHER_EMAIL,
          },
          about: {
            "@type": "Thing",
            name: `Helpline and emergency numbers in ${post.countryName}`,
          },
          citation: post.sources.map((s) => ({
            "@type": "CreativeWork",
            name: s.label,
            url: s.url,
          })),
        }}
      />

      {/* ===== FAQPage schema (AEO — featured snippets / People Also Ask / AI answers) ===== */}
      <JsonLd
        id="ld-blog-faq"
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: post.faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />

      {/* ===== Breadcrumb schema ===== */}
      <JsonLd
        id="ld-blog-breadcrumb"
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Helpline Guides", item: `${SITE_URL}/#/blog` },
            {
              "@type": "ListItem",
              position: 3,
              name: `${post.countryName} Guides`,
              item: `${SITE_URL}/#/blog?country=${post.countryId}`,
            },
            { "@type": "ListItem", position: 4, name: post.title, item: canonical },
          ],
        }}
      />

      <article className="bg-white pb-16">
        {/* Hero cover */}
        <BlogCover post={post} className="h-56 w-full sm:h-80" />

        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {/* Byline */}
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">
              {post.flag} {post.countryName}
            </span>
            <span className="rounded bg-blue-50 px-2 py-0.5 text-blue-700">{post.category}</span>
            <span>Published {post.datePublished}</span>
            <span>·</span>
            <span>Updated {post.dateModified}</span>
            <span>·</span>
            <span>{post.readingTime}</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            {post.title}
          </h1>

          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-sm font-black text-white">
              {BLOG_AUTHOR.name.split(" ").map((n) => n[0]).join("")}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-slate-900">{post.author}</p>
              <p className="text-xs leading-snug text-slate-500">{post.authorRole}</p>
            </div>
          </div>

          {/* Intro */}
          <div className="mt-8 space-y-4">
            {post.intro.map((p, i) => (
              <p
                key={i}
                className={i === 0 ? "text-lg leading-relaxed text-slate-700" : "text-base leading-relaxed text-slate-600"}
              >
                {p}
              </p>
            ))}
          </div>

          {/* Key numbers — high-value snippet target */}
          {post.keyNumbers.length > 0 && (
            <div className="mt-8 rounded-2xl border-2 border-blue-200 bg-blue-50/60 p-5">
              <h2 className="text-base font-extrabold text-slate-900">
                Key numbers for {post.countryName} at a glance
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {post.keyNumbers.map((k) => (
                  <div
                    key={`${k.label}-${k.number}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-blue-200 bg-white px-3.5 py-2.5"
                  >
                    <span className="min-w-0 text-xs font-bold leading-snug text-slate-700">{k.label}</span>
                    <a
                      href={`tel:${k.number.replace(/[^+\d]/g, "")}`}
                      className="shrink-0 font-mono text-sm font-extrabold text-blue-700 hover:underline"
                    >
                      {k.number}
                    </a>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-500">
                All lines are free to call. If you are in immediate physical danger, always dial the
                emergency number first.
              </p>
            </div>
          )}

          {/* Body */}
          <div className="mt-10 space-y-9">
            {post.sections.map((s, idx) => (
              <section key={idx}>
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                  {s.h2}
                </h2>

                {s.paragraphs?.map((p, i) => (
                  <p key={i} className="mt-3 text-base leading-relaxed text-slate-600">
                    {p}
                  </p>
                ))}

                {s.list && (
                  <ul className="mt-4 space-y-2.5">
                    {s.list.map((li, i) => (
                      <li key={i} className="flex gap-2.5 text-base leading-relaxed text-slate-600">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                        <span>{li}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {s.sub?.map((x, i) => (
                  <div key={i} className="mt-5">
                    <h3 className="text-base font-extrabold text-slate-900">{x.h3}</h3>
                    <p className="mt-1.5 text-base leading-relaxed text-slate-600">{x.text}</p>
                  </div>
                ))}
              </section>
            ))}
          </div>

          {/* Outro */}
          <div className="mt-10 rounded-2xl bg-slate-900 p-6 text-white">
            <h2 className="text-lg font-extrabold">What to do next</h2>
            <div className="mt-3 space-y-3">
              {post.outro.map((p, i) => (
                <p key={i} className="text-sm leading-relaxed text-slate-300">
                  {p}
                </p>
              ))}
            </div>
          </div>

          {/* FAQ — AEO target */}
          <section className="mt-12">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Frequently asked questions
            </h2>
            <div className="mt-5 space-y-3">
              {post.faqs.map((f) => (
                <details
                  key={f.q}
                  className="group rounded-2xl border border-slate-200 bg-slate-50/70 p-4 open:border-blue-200 open:bg-white"
                >
                  <summary className="cursor-pointer list-none text-sm font-extrabold text-slate-900 marker:hidden">
                    <span className="mr-2 inline-block text-blue-600 transition group-open:rotate-90">▸</span>
                    {f.q}
                  </summary>
                  <p className="mt-2.5 pl-5 text-sm leading-relaxed text-slate-600">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          {/* Sources — E-E-A-T */}
          {post.sources.length > 0 && (
            <section className="mt-12">
              <h2 className="text-lg font-extrabold text-slate-900">Sources &amp; further reading</h2>
              <ul className="mt-3 space-y-2">
                {post.sources.map((s) => (
                  <li key={s.url} className="text-sm">
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      {s.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Disclaimer */}
          <p className="mt-10 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
            <strong>Disclaimer:</strong> Helpio is an independent public-service directory and is not an
            emergency service. Numbers are verified against official sources but may change — always
            confirm on the official website. If you are in immediate danger, call your local emergency
            number right away.
          </p>

          {/* Related */}
          {related.length > 0 && (
            <section className="mt-12">
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                More guides for {post.flag} {post.countryName}
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {related.map((r) => (
                  <RelatedCard key={r.slug} post={r} onOpen={onOpenPost} />
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}

function RelatedCard({ post, onOpen }: { post: BlogPost; onOpen: (slug: string) => void }) {
  return (
    <button
      onClick={() => onOpen(post.slug)}
      className="group flex gap-3.5 rounded-2xl border border-slate-200 bg-white p-3.5 text-left transition hover:border-blue-300 hover:shadow-md"
    >
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl">
        <BlogCover post={post} className="h-16 w-16" />
      </div>
      <span className="min-w-0">
        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {post.category}
        </span>
        <span className="mt-0.5 block text-sm font-extrabold leading-snug text-slate-900 group-hover:text-blue-700 line-clamp-3">
          {post.title}
        </span>
      </span>
    </button>
  );
}

export { getAllBlogs };
