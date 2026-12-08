import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, Clock, HelpCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import { EDITORIAL_GUIDES } from '../../data/editorialGuides';

const HOME_FAQS = [
  {
    q: 'How does AnimeSenpai calculate Top 100 and Trending anime rankings?',
    a: 'Trending and Top 100 carousels pull live community scores, active watcher counts, and popularity velocity from the AniList GraphQL database, combined with spoiler-free genre curation so viewers can separate seasonal hype from sustained critical acclaim.',
  },
  {
    q: 'Do I need an account to build a watchlist or log episodes?',
    a: 'No sign-up is required to start tracking. Watchlist entries, scores, and episode progress persist immediately in local browser storage and can be exported as a portable JSON file or synced via Firebase Authentication whenever you choose.',
  },
  {
    q: 'Where do official trailers and episode schedules come from?',
    a: 'Airing countdowns and studio metadata sync directly with AniList GraphQL, while trailers play exclusively through privacy-enhanced YouTube embeds (youtube-nocookie.com) linked to verified studio channels. AnimeSenpai never hosts copyrighted episode files.',
  },
  {
    q: 'How do I choose a starting point for long multi-season franchises?',
    a: 'Use our Editorial Watch Order Guides to follow spoiler-free broadcast sequences for franchises like Attack on Titan, JoJo’s Bizarre Adventure, and Fate—plus studio breakdowns and seasonal curation rubrics.',
  },
];

export const EditorialHomeSection: React.FC = () => {
  const featuredGuides = EDITORIAL_GUIDES.slice(0, 3);

  return (
    <section
      id="editorial-guides"
      aria-label="AnimeSenpai Editorial Guides & Discovery Methodology"
      className="py-6 sm:py-10 space-y-8 below-fold-section scroll-reveal-section"
    >
      {/* Featured Editorial Guides */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-[#818cf8]">
              <BookOpen aria-hidden="true" className="w-3.5 h-3.5" />
              <span>Original Editorial Journal</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#f5f5f7] tracking-tight">
              Watch Order Guides, Studio Craft & Curated Insights
            </h2>
          </div>
          <Link
            to="/guides"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#818cf8] hover:text-white transition-colors self-start sm:self-auto"
          >
            <span>Browse all {EDITORIAL_GUIDES.length} guides</span>
            <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {featuredGuides.map((guide) => (
            <article
              key={guide.slug}
              className="rounded-2xl bg-[#0c0c0f] border border-[#23232b] hover:border-[#383844] transition-all p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="px-2 py-0.5 rounded-full bg-[#16161b] border border-[#23232b] text-[#818cf8] font-semibold">
                    {guide.category}
                  </span>
                  <span className="text-[#9a9aa6] inline-flex items-center gap-1">
                    <Clock aria-hidden="true" className="w-3 h-3" />
                    {guide.readTime}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-[#f5f5f7] leading-snug">
                  <Link to={`/guides/${guide.slug}`} className="hover:text-white transition-colors">
                    {guide.title}
                  </Link>
                </h3>
                <p className="text-xs text-[#9a9aa6] leading-relaxed line-clamp-3">
                  {guide.excerpt}
                </p>
              </div>
              <Link
                to={`/guides/${guide.slug}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#818cf8] hover:text-white transition-colors"
              >
                <span>Read full guide</span>
                <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
              </Link>
            </article>
          ))}
        </div>
      </div>

      {/* Editorial Discovery Overview & Platform Value */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 p-6 rounded-2xl bg-[#0c0c0f] border border-[#23232b] space-y-4">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-[#818cf8]">
            <Sparkles aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Why Curated Discovery Matters</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[#f5f5f7] tracking-tight">
            Smarter Anime Recommendations Beyond Endless Grids
          </h2>
          <p className="text-xs sm:text-sm text-[#c8c8d2] leading-relaxed">
            With more than 20,000 anime series, theatrical films, and seasonal OVA specials archived across decades of Japanese animation, raw popularity charts alone often bury slow-burn character dramas, iyashikei healing classics, and studio gems beneath seasonal hype.
          </p>
          <p className="text-xs sm:text-sm text-[#9a9aa6] leading-relaxed">
            AnimeSenpai pairs live AniList community metrics and studio production credits with original viewer frameworks—helping you estimate total episode time commitments, distinguish manga magazine demographics like Shonen and Seinen from narrative genres, and maintain a portable JSON-backed watchlist across devices.
          </p>
          <ul className="space-y-2 pt-1 text-xs text-[#c8c8d2]">
            <li className="flex items-start gap-2">
              <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-[#818cf8] flex-shrink-0 mt-0.5" />
              <span>Verify spoiler-safe franchise watch orders before committing to long series.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-[#818cf8] flex-shrink-0 mt-0.5" />
              <span>Filter live catalogs by studio, release format, seasonal airing slot, and genre affinity.</span>
            </li>
          </ul>
        </div>

        {/* Discovery & Platform FAQ */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-[#0c0c0f] border border-[#23232b] space-y-4">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-[#818cf8]">
            <HelpCircle aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Frequently Asked Questions</span>
          </div>
          <div className="space-y-3.5">
            {HOME_FAQS.map((item, idx) => (
              <div key={idx} className="pb-3 border-b border-[#1a1a22] last:border-b-0 last:pb-0 space-y-1">
                <h3 className="text-xs sm:text-sm font-bold text-[#f5f5f7]">
                  {item.q}
                </h3>
                <p className="text-xs text-[#9a9aa6] leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
