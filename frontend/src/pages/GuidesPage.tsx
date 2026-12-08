import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  ArrowRight,
  Sparkles,
  User,
  CheckCircle2,
  Compass,
} from 'lucide-react';
import { EDITORIAL_GUIDES, type EditorialGuide } from '../data/editorialGuides';
import { useSEO, SITE_URL } from '../utils/seo';

const CATEGORIES: Array<'All' | EditorialGuide['category']> = [
  'All',
  'Watch Orders',
  'Curation',
  'Studios & Craft',
  'Genres & Culture',
  'Tracking Guide',
];

export const GuidesPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | EditorialGuide['category']>('All');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const filteredGuides =
    selectedCategory === 'All'
      ? EDITORIAL_GUIDES
      : EDITORIAL_GUIDES.filter((g) => g.category === selectedCategory);

  const featuredGuide = EDITORIAL_GUIDES[0];

  const guidesSchema = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'AnimeSenpai Editorial Guides & Viewing Roadmaps',
      description:
        'Original watch order roadmaps, seasonal anime curation frameworks, studio histories, and watchlist tracking guides authored by the AnimeSenpai editorial team.',
      url: `${SITE_URL}/guides`,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: EDITORIAL_GUIDES.map((g, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: g.title,
          url: `${SITE_URL}/guides/${g.slug}`,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Editorial Guides', item: `${SITE_URL}/guides` },
      ],
    },
  ];

  useSEO({
    title: 'Editorial Guides, Watch Orders & Studio Deep Dives • AnimeSenpai',
    description:
      'Original anime watch order guides, seasonal curation methodology, studio craft analysis, and personal watchlist rubrics written by AnimeSenpai.',
    keywords:
      'anime watch order guides, seasonal anime curation, anime studio history, anime demographics explained, anime watchlist tips',
    canonicalUrl: `${SITE_URL}/guides`,
    jsonLd: guidesSchema,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10 animate-fadeIn">
      {/* Editorial Header */}
      <header className="space-y-4 pb-8 border-b border-[#23232b]">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16161b] border border-[#23232b] text-[#818cf8] text-xs font-semibold">
          <BookOpen aria-hidden="true" className="w-3.5 h-3.5" />
          <span>AnimeSenpai Editorial Journal</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#f5f5f7] tracking-tight leading-tight">
              Anime Guides, Watch Orders & Deep Dives
            </h1>
            <p className="text-sm sm:text-base text-[#9a9aa6] leading-relaxed">
              Independent, spoiler-safe roadmaps, studio breakdowns, and practical frameworks crafted to help you pick better shows, understand production craft, and curate a meaningful watchlist.
            </p>
          </div>
          <Link
            to="/discover"
            className="anilist-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold flex-shrink-0 self-start md:self-auto"
          >
            <Compass aria-hidden="true" className="w-4 h-4 text-[#818cf8]" />
            <span>Explore Live Catalog</span>
          </Link>
        </div>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-2" role="tablist" aria-label="Filter editorial guides by category">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#5360e6] text-white shadow-[0_4px_16px_rgba(83,96,230,0.3)]'
                    : 'bg-[#0c0c0f] text-[#9a9aa6] hover:text-white border border-[#23232b] hover:border-[#383844]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </header>

      {/* Featured Guide Spotlight */}
      {selectedCategory === 'All' && (
        <section aria-label="Featured editorial guide">
          <Link
            to={`/guides/${featuredGuide.slug}`}
            className="group block rounded-2xl p-6 sm:p-8 bg-[#0c0c0f] border border-[#23232b] hover:border-[#5360e6]/60 transition-all duration-300 shadow-2xl"
          >
            <div className="flex flex-wrap items-center gap-2.5 mb-3 text-xs">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#5360e6]/20 text-[#818cf8] border border-[#5360e6]/40 font-semibold">
                <Sparkles aria-hidden="true" className="w-3 h-3" />
                <span>Featured Guide · {featuredGuide.category}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[#9a9aa6]">
                <Clock aria-hidden="true" className="w-3.5 h-3.5" />
                <span>{featuredGuide.readTime}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[#9a9aa6]">
                <User aria-hidden="true" className="w-3.5 h-3.5" />
                <span>{featuredGuide.author}</span>
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#f5f5f7] group-hover:text-white tracking-tight mb-3">
              {featuredGuide.title}
            </h2>
            <p className="text-sm text-[#c8c8d2] leading-relaxed max-w-4xl mb-5">
              {featuredGuide.excerpt}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
              {featuredGuide.keyTakeaways.map((tip, i) => (
                <div key={i} className="p-3 rounded-xl bg-[#16161b] border border-[#23232b] flex items-start gap-2 text-xs text-[#c8c8d2]">
                  <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-[#818cf8] flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{tip}</span>
                </div>
              ))}
            </div>

            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#818cf8] group-hover:text-white transition-colors">
              <span>Read Full Watch Order Roadmap</span>
              <ArrowRight aria-hidden="true" className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        </section>
      )}

      {/* Articles Grid */}
      <section aria-label="Editorial guide library" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredGuides.map((guide) => (
          <article
            key={guide.slug}
            className="flex flex-col rounded-2xl bg-[#0c0c0f] border border-[#23232b] hover:border-[#383844] transition-all overflow-hidden"
          >
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#16161b] border border-[#23232b] text-[#818cf8] font-semibold">
                    {guide.category}
                  </span>
                  <span className="text-[#9a9aa6] inline-flex items-center gap-1">
                    <Clock aria-hidden="true" className="w-3 h-3" />
                    {guide.readTime}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#f5f5f7] leading-snug tracking-tight">
                  <Link to={`/guides/${guide.slug}`} className="hover:text-white transition-colors">
                    {guide.title}
                  </Link>
                </h2>

                <p className="text-xs text-[#9a9aa6] leading-relaxed">
                  {guide.excerpt}
                </p>
              </div>

              <div className="pt-4 border-t border-[#1a1a22] flex items-center justify-between gap-3">
                <span className="text-[11px] text-[#9a9aa6]">
                  Updated {guide.updatedAt}
                </span>
                <Link
                  to={`/guides/${guide.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#818cf8] hover:text-white transition-colors"
                >
                  <span>Read Guide</span>
                  <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
};

export default GuidesPage;
