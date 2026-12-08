import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Calendar,
  User,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  Compass,
} from 'lucide-react';
import { EDITORIAL_GUIDES, getGuideBySlug } from '../data/editorialGuides';
import { useSEO, SITE_URL } from '../utils/seo';

export const GuideDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const guide = slug ? getGuideBySlug(slug) : undefined;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const articleSchema = guide
    ? [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: guide.title,
          description: guide.excerpt,
          author: [
            {
              '@type': 'Person',
              '@id': 'https://www.instagram.com/purohitshivam23/#person',
              name: 'Purohit Shivam',
              url: 'https://www.instagram.com/purohitshivam23/',
              sameAs: ['https://www.instagram.com/purohitshivam23/'],
            },
            {
              '@type': 'Person',
              name: guide.author,
            },
          ],
          copyrightHolder: {
            '@type': 'Person',
            '@id': 'https://www.instagram.com/purohitshivam23/#person',
            name: 'Purohit Shivam',
            url: 'https://www.instagram.com/purohitshivam23/',
            sameAs: ['https://www.instagram.com/purohitshivam23/'],
          },
          publisher: {
            '@type': 'Organization',
            '@id': `${SITE_URL}/#organization`,
            name: 'AnimeSenpai',
            founder: {
              '@type': 'Person',
              '@id': 'https://www.instagram.com/purohitshivam23/#person',
              name: 'Purohit Shivam',
              url: 'https://www.instagram.com/purohitshivam23/',
              sameAs: ['https://www.instagram.com/purohitshivam23/'],
            },
          },
          datePublished: guide.publishedAt,
          dateModified: guide.updatedAt,
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `${SITE_URL}/guides/${guide.slug}`,
          },
          articleSection: guide.category,
          keywords: guide.keywords,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Editorial Guides', item: `${SITE_URL}/guides` },
            {
              '@type': 'ListItem',
              position: 3,
              name: guide.title,
              item: `${SITE_URL}/guides/${guide.slug}`,
            },
          ],
        },
      ]
    : null;

  useSEO({
    title: guide ? `${guide.title} • AnimeSenpai Guides` : 'Guide Not Found • AnimeSenpai',
    description: guide
      ? guide.excerpt
      : 'Browse AnimeSenpai original watch order guides, seasonal curation methodology, and studio analysis.',
    keywords: guide?.keywords,
    canonicalUrl: guide ? `${SITE_URL}/guides/${guide.slug}` : `${SITE_URL}/guides`,
    ogType: guide ? 'article' : 'website',
    robots: guide ? undefined : 'noindex, follow',
    jsonLd: articleSchema,
  });

  if (!guide) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#f5f5f7]">Guide Not Found</h1>
        <p className="text-sm text-[#9a9aa6]">
          We couldn’t find that editorial article. Browse our full collection of anime watch order guides and studio analysis below.
        </p>
        <Link
          to="/guides"
          className="anilist-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold"
        >
          <BookOpen aria-hidden="true" className="w-4 h-4" />
          <span>Browse All Guides</span>
        </Link>
      </div>
    );
  }

  const relatedGuides = EDITORIAL_GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3);

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 animate-fadeIn">
      {/* Breadcrumb & Back Link */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#9a9aa6]">
        <Link to="/" className="hover:text-white transition">Home</Link>
        <span>/</span>
        <Link to="/guides" className="hover:text-white transition">Guides</Link>
        <span>/</span>
        <span className="text-[#c8c8d2] truncate">{guide.category}</span>
      </nav>

      {/* Article Header */}
      <header className="space-y-4 pb-6 border-b border-[#23232b]">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#5360e6]/20 text-[#818cf8] border border-[#5360e6]/40 text-xs font-semibold">
          {guide.category}
        </span>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#f5f5f7] tracking-tight leading-tight">
          {guide.title}
        </h1>

        <p className="text-sm sm:text-base text-[#c8c8d2] leading-relaxed">
          {guide.subtitle}
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[#9a9aa6]">
          <span className="inline-flex items-center gap-1.5">
            <User aria-hidden="true" className="w-3.5 h-3.5 text-[#818cf8]" />
            <span>
              <strong className="text-[#f5f5f7]">{guide.author}</strong> · {guide.authorRole}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Updated {guide.updatedAt}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden="true" className="w-3.5 h-3.5" />
            <span>{guide.readTime}</span>
          </span>
        </div>
      </header>

      {/* Key Takeaways Summary Box */}
      <section aria-label="Key takeaways" className="p-5 sm:p-6 rounded-2xl bg-[#0c0c0f] border border-[#23232b] space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-widest text-[#818cf8] font-bold">
          Key Takeaways
        </h2>
        <ul className="space-y-2.5 text-xs sm:text-sm text-[#c8c8d2]">
          {guide.keyTakeaways.map((point, index) => (
            <li key={index} className="flex items-start gap-2.5">
              <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-[#818cf8] flex-shrink-0 mt-0.5" />
              <span className="leading-relaxed">{point}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Article Body Sections */}
      <div className="space-y-8 text-sm sm:text-[15px] text-[#c8c8d2] leading-relaxed">
        {guide.sections.map((section, idx) => (
          <section key={idx} className="space-y-3.5">
            <h2 className="text-xl sm:text-2xl font-bold text-[#f5f5f7] tracking-tight pt-2">
              {section.heading}
            </h2>
            {section.paragraphs.map((p, pIdx) => (
              <p key={pIdx}>{p}</p>
            ))}
            {section.bullets && section.bullets.length > 0 && (
              <ul className="space-y-2 pl-4 border-l-2 border-[#5360e6]/50 my-4">
                {section.bullets.map((b, bIdx) => (
                  <li key={bIdx} className="text-xs sm:text-sm text-[#c8c8d2] leading-relaxed">
                    {b}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* Referenced Anime Cards */}
      {guide.recommendedAnimeIds.length > 0 && (
        <section className="p-5 sm:p-6 rounded-2xl bg-[#0c0c0f] border border-[#23232b] space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-[#f5f5f7] flex items-center gap-2">
            <Compass aria-hidden="true" className="w-4 h-4 text-[#818cf8]" />
            <span>Titles Referenced in This Guide</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {guide.recommendedAnimeIds.map((item) => (
              <Link
                key={item.id}
                to={`/anime/${item.id}`}
                className="p-4 rounded-xl bg-[#16161b] border border-[#23232b] hover:border-[#5360e6]/50 transition group space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#f5f5f7] group-hover:text-white">
                    {item.title}
                  </span>
                  <ArrowRight aria-hidden="true" className="w-3.5 h-3.5 text-[#818cf8]" />
                </div>
                <p className="text-xs text-[#9a9aa6] leading-relaxed">{item.reason}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Continue Reading Section */}
      <section className="pt-8 border-t border-[#23232b] space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#f5f5f7]">More Editorial Guides</h2>
          <Link to="/guides" className="text-xs font-semibold text-[#818cf8] hover:text-white transition">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {relatedGuides.map((rel) => (
            <Link
              key={rel.slug}
              to={`/guides/${rel.slug}`}
              className="p-4 rounded-xl bg-[#0c0c0f] border border-[#23232b] hover:border-[#383844] transition space-y-2"
            >
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#818cf8]">
                {rel.category}
              </span>
              <h3 className="text-xs sm:text-sm font-bold text-[#f5f5f7] leading-snug line-clamp-2">
                {rel.title}
              </h3>
              <span className="block text-[11px] text-[#9a9aa6]">{rel.readTime}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="pt-4">
        <Link
          to="/guides"
          className="anilist-btn-secondary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold"
        >
          <ArrowLeft aria-hidden="true" className="w-3.5 h-3.5" />
          <span>Back to All Editorial Guides</span>
        </Link>
      </div>
    </article>
  );
};

export default GuideDetailPage;
