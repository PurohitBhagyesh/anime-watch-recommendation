import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SITE_URL = 'https://www.animesenpai.online';
const distDir = path.resolve(__dirname, '../dist');
const indexHtmlPath = path.join(distDir, 'index.html');
const trailersPath = path.resolve(__dirname, '../src/data/animeTrailers.json');
const initialDataPath = path.resolve(__dirname, '../src/data/initialHomeData.json');
const guidesPath = path.resolve(__dirname, '../src/data/editorialGuides.json');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('dist/index.html not found! Run vite build before prerendering.');
  process.exit(1);
}

let baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');

// Inline compiled CSS into <style> to eliminate render-blocking CSS request
const cssLinkRegex = /<link rel="stylesheet"[^>]*href="(\/assets\/index-[^"]+\.css)"[^>]*>/;
const cssMatch = baseHtml.match(cssLinkRegex);
if (cssMatch) {
  const cssHref = cssMatch[1];
  const cssFilePath = path.join(distDir, cssHref);
  if (fs.existsSync(cssFilePath)) {
    const cssContent = fs.readFileSync(cssFilePath, 'utf8');
    baseHtml = baseHtml.replace(cssMatch[0], `<style id="app-critical-css">${cssContent}</style>`);
    console.log(`Successfully inlined critical CSS (${cssContent.length} bytes) to eliminate render-blocking CSS!`);
  }
}

// Load catalog, trailers, and original editorial guides
const trailers = fs.existsSync(trailersPath) ? JSON.parse(fs.readFileSync(trailersPath, 'utf8')) : {};
const guides = fs.existsSync(guidesPath) ? JSON.parse(fs.readFileSync(guidesPath, 'utf8')) : [];
const catalogRaw = JSON.parse(fs.readFileSync(initialDataPath, 'utf8'));
const animeMap = new Map();

function extractAnime(item) {
  if (!item) return;
  if (Array.isArray(item)) {
    item.forEach(extractAnime);
  } else if (item && typeof item === 'object' && item.id) {
    if (!animeMap.has(item.id)) {
      animeMap.set(item.id, item);
    }
  }
}

for (const k of Object.keys(catalogRaw)) {
  extractAnime(catalogRaw[k]);
}

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const STATIC_HEADER = `
  <header class="sticky top-0 z-40 border-b border-[#23232b] bg-[#000000]/90">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
      <a href="/" class="text-white font-bold tracking-tight text-base">AnimeSenpai •</a>
      <nav aria-label="Primary navigation" class="flex items-center gap-4 text-xs sm:text-sm text-[#c8c8d2]">
        <a href="/">Home</a>
        <a href="/discover">Discover</a>
        <a href="/guides">Guides</a>
        <a href="/watchlist">Watchlist</a>
        <a href="/about">About</a>
      </nav>
    </div>
  </header>
`;

const STATIC_FOOTER = `
  <footer class="mt-8 border-t border-[#23232b] bg-[#000000] text-[#9a9aa6] text-xs">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
      <p class="max-w-2xl leading-relaxed">
        AnimeSenpai (animesenpai.online) is an independent anime discovery catalog, original editorial guide library, and personal watchlist tracker powered by AniList GraphQL.
      </p>
      <nav aria-label="Footer navigation" class="flex flex-wrap gap-3 text-[#c8c8d2]">
        <a href="/guides">Editorial Guides</a>
        <a href="/discover">Browse Catalog</a>
        <a href="/watchlist">My Watchlist</a>
        <a href="/about">About Us</a>
        <a href="/privacy">Privacy Policy</a>
        <a href="/terms">Terms of Service</a>
        <a href="/license">License</a>
        <a href="/security">Security</a>
        <a href="mailto:support@animesenpai.online">Contact Support</a>
      </nav>
      <p>© 2026 AnimeSenpai (animesenpai.online) · Support: support@animesenpai.online</p>
    </div>
  </footer>
`;

function buildStaticPage({
  canonicalPath,
  title,
  description,
  keywords,
  ogType,
  videoData,
  jsonLd,
  bodyContent,
}) {
  const fullCanonical = `${SITE_URL}${canonicalPath}`;
  let html = baseHtml;

  html = html.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<link rel="canonical" href=".*?" \/>/,
    `<link rel="canonical" href="${fullCanonical}" />`
  );
  html = html.replace(
    /<meta name="description"\s+content=".*?" \/>/s,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );
  if (keywords) {
    html = html.replace(
      /<meta name="keywords"\s+content=".*?" \/>/s,
      `<meta name="keywords" content="${escapeHtml(keywords)}" />`
    );
  }
  if (ogType) {
    html = html.replace(
      /<meta property="og:type" content=".*?" \/>/,
      `<meta property="og:type" content="${escapeHtml(ogType)}" />`
    );
    if (ogType === 'article') {
      html = html.replace(
        '</head>',
        `  <meta property="article:author" content="https://www.instagram.com/purohitshivam23/" />\n</head>`
      );
    }
  }

  html = html.replace(
    /<meta property="og:url" content=".*?" \/>/,
    `<meta property="og:url" content="${fullCanonical}" />`
  );
  html = html.replace(
    /<meta property="og:title" content=".*?" \/>/,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta property="og:description"\s+content=".*?" \/>/s,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );

  html = html.replace(
    /<meta name="twitter:url" content=".*?" \/>/,
    `<meta name="twitter:url" content="${fullCanonical}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content=".*?" \/>/,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description"\s+content=".*?" \/>/s,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`
  );

  if (videoData) {
    const videoTags = `
  <meta property="og:type" content="video.other" />
  <meta property="og:video" content="https://www.youtube.com/embed/${videoData.trailerId}" />
  <meta property="og:video:url" content="https://www.youtube.com/embed/${videoData.trailerId}" />
  <meta property="og:video:secure_url" content="https://www.youtube.com/embed/${videoData.trailerId}" />
  <meta property="og:video:type" content="text/html" />
  <meta property="og:video:width" content="1280" />
  <meta property="og:video:height" content="720" />
  <meta name="twitter:card" content="player" />
  <meta name="twitter:player" content="https://www.youtube.com/embed/${videoData.trailerId}" />
  <meta name="twitter:player:width" content="1280" />
  <meta name="twitter:player:height" content="720" />`;
    html = html.replace('<!-- Open Graph / Social Sharing Preview -->', `<!-- Open Graph / Social Sharing Preview -->${videoTags}`);
  }

  if (jsonLd) {
    const jsonLdScript = `\n  <script type="application/ld+json" id="prerender-jsonld">\n${JSON.stringify(jsonLd, null, 2)}\n  </script>`;
    html = html.replace('</head>', `${jsonLdScript}\n</head>`);
  }

  if (bodyContent) {
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root">${STATIC_HEADER}${bodyContent}${STATIC_FOOTER}</div>`
    );
  }

  return html;
}

// 1. PRERENDER CORE STATIC PAGES WITH RICH, ORIGINAL CONTENT
const trendingHighlights = (catalogRaw.trending || []).slice(0, 8);
const trendingLinksHtml = trendingHighlights
  .map((item) => {
    const t = item.title?.english || item.title?.romaji || item.title?.userPreferred;
    const desc = (item.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
    return `<article class="p-4 rounded-xl bg-[#0c0c0f] border border-[#23232b]">
      <h3 class="text-sm font-bold text-white"><a href="/anime/${item.id}">${escapeHtml(t)}</a></h3>
      <p class="text-xs text-[#9a9aa6] mt-1">${escapeHtml((item.genres || []).join(' · '))}</p>
      <p class="text-xs text-[#c8c8d2] mt-2">${escapeHtml(desc)}...</p>
    </article>`;
  })
  .join('\n');

const staticPages = [
  {
    path: '/discover',
    title: 'Discover Anime • Top Recommendations & Seasonal Schedules • AnimeSenpai',
    description: 'Explore 20,000+ anime titles, discover top seasonal anime, filter by genre, and track your watchlist on AnimeSenpai.',
    bodyContent: `
      <main class="min-h-screen bg-[#070709] text-[#f5f5f7] p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
        <h1 class="text-3xl font-black tracking-tight text-white">Discover Anime Catalog</h1>
        <p class="text-[#c8c8d2] text-sm leading-relaxed max-w-3xl">
          Filter and explore over 20,000 anime series, theatrical feature films, OVAs, and upcoming seasonal broadcasts synced live with AniList GraphQL. Compare community score percentiles, inspect studio credits, preview official trailers, and build your personal watchlist.
        </p>
        <nav aria-label="Catalog categories" class="flex flex-wrap gap-2 text-xs">
          <a href="/discover?sort=POPULARITY_DESC" class="px-3 py-1.5 rounded-full bg-[#121217] border border-[#23232b] text-white">Top 100 Popular</a>
          <a href="/discover?sort=SCORE_DESC" class="px-3 py-1.5 rounded-full bg-[#121217] border border-[#23232b] text-white">Highest Rated</a>
          <a href="/discover?seasonal=true" class="px-3 py-1.5 rounded-full bg-[#121217] border border-[#23232b] text-white">Current Season</a>
          <a href="/guides" class="px-3 py-1.5 rounded-full bg-[#121217] border border-[#23232b] text-white">Editorial Watch Guides</a>
        </nav>
        <section class="space-y-3">
          <h2 class="text-xl font-bold text-white">Featured Catalog Highlights</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            ${trendingLinksHtml}
          </div>
        </section>
      </main>
    `,
  },
  {
    path: '/watchlist',
    title: 'My Watchlist • AnimeSenpai',
    description: 'Track your anime watch progress, manage watching, planning, completed series, and sync your watchlist seamlessly on AnimeSenpai.',
    bodyContent: `
      <main class="min-h-screen bg-[#070709] text-[#f5f5f7] p-6 sm:p-8 max-w-5xl mx-auto space-y-6">
        <h1 class="text-3xl font-black tracking-tight text-white">My Anime Watchlist & Progress Rubric</h1>
        <p class="text-[#c8c8d2] text-sm leading-relaxed">
          Manage your personal anime tracker across Watching, Planning, Completed, On Hold, Rewatching, and Dropped statuses. Guest watchlists save locally in your browser without mandatory sign-in, and sync cleanly with JSON import/export portability.
        </p>
        <section class="p-6 rounded-2xl bg-[#0c0c0f] border border-[#23232b] space-y-3">
          <h2 class="text-lg font-bold text-white">Recommended 1–10 Personal Scoring Scale</h2>
          <p class="text-xs sm:text-sm text-[#9a9aa6] leading-relaxed">
            Reserve 9–10 ratings for memorable classics that defined a genre or left lasting craft impact, 7–8 for strong seasonal standouts, 5–6 for casual entertainment, and 1–4 for drops with pacing flaws. Spreading your scores improves personal genre-affinity analytics.
          </p>
          <a href="/guides/how-to-build-track-anime-watchlist" class="inline-block text-xs font-bold text-[#818cf8]">Read the Watchlist Organization Guide →</a>
        </section>
      </main>
    `,
  },
  {
    path: '/about',
    title: 'About AnimeSenpai • Mission, Editorial Standards & Transparency',
    description: 'Learn about AnimeSenpai: an independent, open-source anime discovery catalog, original editorial guide library, and watchlist tracker.',
    bodyContent: `
      <main class="min-h-screen bg-[#070709] text-[#f5f5f7] p-6 sm:p-8 max-w-4xl mx-auto space-y-6">
        <h1 class="text-3xl font-black tracking-tight text-white">About AnimeSenpai</h1>
        <p class="text-[#c8c8d2] text-sm leading-relaxed">
          AnimeSenpai (animesenpai.online) is an independent anime discovery catalog, editorial viewing guide publication, and personal watchlist tracking platform maintained by Bhagyesh Purohit. We are not affiliated with third-party anime news blogs or pirate video mirrors.
        </p>
        <section class="p-6 rounded-2xl bg-[#0c0c0f] border border-[#23232b] space-y-3">
          <h2 class="text-lg font-bold text-white">Editorial Standards & Legal Sourcing</h2>
          <p class="text-xs sm:text-sm text-[#c8c8d2] leading-relaxed">
            Our Editorial Guides Hub publishes original watch-order roadmaps, seasonal curation frameworks, studio histories, and demographic explainers reviewed directly by our maintainer. Live schedule metrics come from AniList GraphQL, and trailers load exclusively through official privacy-enhanced YouTube embeds (youtube-nocookie.com).
          </p>
          <p class="text-xs text-[#9a9aa6]">
            Contact & DMCA requests: <a href="mailto:support@animesenpai.online" class="text-white underline">support@animesenpai.online</a>
          </p>
        </section>
      </main>
    `,
  },
  {
    path: '/privacy',
    title: 'Privacy Policy • AnimeSenpai',
    description: 'Read the AnimeSenpai Privacy Policy. We respect your data, disclose Google advertising cookies clearly, and provide one-click account deletion.',
    bodyContent: `
      <main class="min-h-screen bg-[#070709] text-[#f5f5f7] p-6 sm:p-8 max-w-4xl mx-auto space-y-5">
        <h1 class="text-3xl font-black tracking-tight text-white">Privacy Policy</h1>
        <p class="text-[#c8c8d2] text-sm leading-relaxed">
          AnimeSenpai follows a privacy-first architecture. Visitors can browse the catalog, read editorial guides, and maintain a local browser watchlist without creating an account.
        </p>
        <h2 class="text-lg font-bold text-white">1. Local Storage & Optional Firebase Account Sync</h2>
        <p class="text-xs sm:text-sm text-[#9a9aa6] leading-relaxed">
          Watchlist titles, episode counts, and preferences persist in browser localStorage and can be exported as JSON or permanently deleted at any time from Settings.
        </p>
        <h2 class="text-lg font-bold text-white">2. Google Advertising & Cookies</h2>
        <p class="text-xs sm:text-sm text-[#9a9aa6] leading-relaxed">
          Third-party vendors including Google use cookies to serve ads based on prior visits to this website or other websites on the Internet. Users may opt out of personalized advertising at Google Ads Settings (adssettings.google.com) or www.aboutads.info/choices/.
        </p>
      </main>
    `,
  },
  {
    path: '/terms',
    title: 'Terms of Service • AnimeSenpai',
    description: 'Review the Terms of Service for AnimeSenpai. Understand copyright compliance, user guidelines, and open-source platform policies.',
    bodyContent: `
      <main class="min-h-screen bg-[#070709] text-[#f5f5f7] p-6 sm:p-8 max-w-4xl mx-auto space-y-5">
        <h1 class="text-3xl font-black tracking-tight text-white">Terms of Service</h1>
        <p class="text-[#c8c8d2] text-sm leading-relaxed">
          By accessing AnimeSenpai (animesenpai.online), you agree to these Terms of Service. AnimeSenpai operates strictly as an informational catalog, original guide publication, and personal watchlist tracker—never hosting or distributing copyrighted video episodes.
        </p>
        <h2 class="text-lg font-bold text-white">Intellectual Property & DMCA</h2>
        <p class="text-xs sm:text-sm text-[#9a9aa6] leading-relaxed">
          All anime artwork, character portraits, and studio trademarks belong to their respective copyright holders. For takedown or attribution inquiries, email support@animesenpai.online.
        </p>
      </main>
    `,
  },
  {
    path: '/license',
    title: 'License • AnimeSenpai',
    description: 'Review the open source software license and content attributions governing the AnimeSenpai platform.',
    bodyContent: `
      <main class="min-h-screen bg-[#070709] text-[#f5f5f7] p-6 sm:p-8 max-w-4xl mx-auto space-y-5">
        <h1 class="text-3xl font-black tracking-tight text-white">Open Source License & Attributions</h1>
        <p class="text-[#c8c8d2] text-sm leading-relaxed">
          AnimeSenpai source code is licensed under the permissive MIT License. Live anime catalog records are powered by AniList GraphQL API, icons by Lucide React, and UI components by React 19 and Tailwind CSS.
        </p>
      </main>
    `,
  },
  {
    path: '/security',
    title: 'Security Center • AnimeSenpai',
    description: 'Learn how AnimeSenpai secures user data with strict Content Security Policy, parameterized queries, and Firebase authentication.',
    bodyContent: `
      <main class="min-h-screen bg-[#070709] text-[#f5f5f7] p-6 sm:p-8 max-w-4xl mx-auto space-y-5">
        <h1 class="text-3xl font-black tracking-tight text-white">Security Center</h1>
        <p class="text-[#c8c8d2] text-sm leading-relaxed">
          AnimeSenpai protects visitor data using strict HTTP Content-Security-Policy headers, HSTS preload, parameterized ORM queries, progressive rate limiting, and owner-scoped Firebase security rules.
        </p>
      </main>
    `,
  },
];

for (const sp of staticPages) {
  const targetDir = path.join(distDir, sp.path.replace(/^\//, ''));
  ensureDir(targetDir);
  const html = buildStaticPage({
    canonicalPath: sp.path,
    title: sp.title,
    description: sp.description,
    bodyContent: sp.bodyContent,
  });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}
console.log(`Prerendered ${staticPages.length} core static pages`);

// 2. PRERENDER EDITORIAL GUIDES INDEX & ALL LONG-FORM GUIDE ARTICLES
if (guides.length > 0) {
  const guideCardsHtml = guides
    .map(
      (g) => `
      <article class="p-6 rounded-2xl bg-[#0c0c0f] border border-[#23232b] space-y-3">
        <div class="text-xs text-[#818cf8] font-mono">${escapeHtml(g.category)} · ${escapeHtml(g.readTime)}</div>
        <h2 class="text-xl font-bold text-white"><a href="/guides/${escapeHtml(g.slug)}">${escapeHtml(g.title)}</a></h2>
        <p class="text-sm text-[#c8c8d2] leading-relaxed">${escapeHtml(g.excerpt)}</p>
        <a href="/guides/${escapeHtml(g.slug)}" class="inline-block text-xs font-bold text-[#818cf8]">Read full guide →</a>
      </article>`
    )
    .join('\n');

  const guidesIndexDir = path.join(distDir, 'guides');
  ensureDir(guidesIndexDir);
  const guidesIndexHtml = buildStaticPage({
    canonicalPath: '/guides',
    title: 'Editorial Guides, Watch Orders & Studio Deep Dives • AnimeSenpai',
    description:
      'Original anime watch order guides, seasonal curation methodology, studio craft analysis, and personal watchlist rubrics written by AnimeSenpai.',
    keywords: 'anime watch order guides, seasonal anime curation, anime studio history, anime demographics explained',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'AnimeSenpai Editorial Guides',
      url: `${SITE_URL}/guides`,
    },
    bodyContent: `
      <main class="min-h-screen bg-[#070709] text-[#f5f5f7] p-6 sm:p-8 max-w-6xl mx-auto space-y-8">
        <header class="space-y-3">
          <h1 class="text-3xl sm:text-4xl font-extrabold text-white">Anime Guides, Watch Orders & Deep Dives</h1>
          <p class="text-sm text-[#c8c8d2] max-w-3xl leading-relaxed">
            Original, spoiler-safe roadmaps, animation studio breakdowns, and curation frameworks authored by the AnimeSenpai editorial team.
          </p>
        </header>
        <section class="grid grid-cols-1 md:grid-cols-2 gap-6">${guideCardsHtml}</section>
      </main>
    `,
  });
  fs.writeFileSync(path.join(guidesIndexDir, 'index.html'), guidesIndexHtml, 'utf8');

  for (const g of guides) {
    const sectionsHtml = (g.sections || [])
      .map((sec) => {
        const paras = (sec.paragraphs || []).map((p) => `<p class="text-sm text-[#c8c8d2] leading-relaxed">${escapeHtml(p)}</p>`).join('\n');
        const bullets =
          sec.bullets && sec.bullets.length > 0
            ? `<ul class="list-disc list-inside space-y-1.5 text-sm text-[#c8c8d2] pl-2">${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('\n')}</ul>`
            : '';
        return `<section class="space-y-3"><h2 class="text-2xl font-bold text-white">${escapeHtml(sec.heading)}</h2>${paras}${bullets}</section>`;
      })
      .join('\n');

    const guideDir = path.join(distDir, 'guides', g.slug);
    ensureDir(guideDir);
    const guideHtml = buildStaticPage({
      canonicalPath: `/guides/${g.slug}`,
      title: `${g.title} • AnimeSenpai Guides`,
      description: g.excerpt,
      keywords: g.keywords,
      ogType: 'article',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: g.title,
        description: g.excerpt,
        author: [
          {
            '@type': 'Person',
            '@id': 'https://www.instagram.com/purohitshivam23/#person',
            name: 'Purohit Shivam',
            url: 'https://www.instagram.com/purohitshivam23/',
            sameAs: ['https://www.instagram.com/purohitshivam23/'],
          },
          { '@type': 'Person', name: g.author },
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
        datePublished: g.publishedAt,
        dateModified: g.updatedAt,
        mainEntityOfPage: `${SITE_URL}/guides/${g.slug}`,
      },
      bodyContent: `
        <main class="min-h-screen bg-[#070709] text-[#f5f5f7] p-6 sm:p-8 max-w-4xl mx-auto">
          <article class="space-y-6">
            <header class="space-y-3 pb-6 border-b border-[#23232b]">
              <span class="text-xs font-mono text-[#818cf8]">${escapeHtml(g.category)} · ${escapeHtml(g.readTime)}</span>
              <h1 class="text-3xl sm:text-4xl font-extrabold text-white">${escapeHtml(g.title)}</h1>
              <p class="text-sm text-[#c8c8d2]">${escapeHtml(g.subtitle)}</p>
              <p class="text-xs text-[#9a9aa6]">By ${escapeHtml(g.author)} · Updated ${escapeHtml(g.updatedAt)}</p>
            </header>
            <section class="p-5 rounded-2xl bg-[#0c0c0f] border border-[#23232b] space-y-2">
              <h2 class="text-xs font-mono uppercase text-[#818cf8]">Key Takeaways</h2>
              <ul class="list-disc list-inside space-y-1 text-xs sm:text-sm text-[#c8c8d2]">
                ${(g.keyTakeaways || []).map((k) => `<li>${escapeHtml(k)}</li>`).join('\n')}
              </ul>
            </section>
            <div class="space-y-6">${sectionsHtml}</div>
          </article>
        </main>
      `,
    });
    fs.writeFileSync(path.join(guideDir, 'index.html'), guideHtml, 'utf8');
  }
  console.log(`Prerendered Editorial Guides index + ${guides.length} long-form guide articles`);
}

// 3. PRERENDER ANIME DETAIL PAGES (WITH EDITORIAL VIEWING GUIDE & VIDEO INDEXING)
let animeCount = 0;
for (const [id, anime] of animeMap.entries()) {
  const animeTitle =
    anime.title?.english || anime.title?.romaji || anime.title?.native || `Anime ${id}`;
  const cleanSynopsis = (anime.description || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 320);
  const pageDesc = cleanSynopsis
    ? `${cleanSynopsis.slice(0, 180)}... Explore viewing guide, episode runtime, and official trailers on AnimeSenpai.`
    : `Explore ${animeTitle} on AnimeSenpai. Ratings, viewing guide, airing schedules, and official trailers.`;

  const trailerInfo = trailers[id];
  const hasTrailer = Boolean(trailerInfo?.trailerId);
  const studioName = anime.studios?.nodes?.[0]?.name || 'Independent Production';
  const estHours =
    anime.episodes && anime.duration
      ? Math.max(1, Math.round((anime.episodes * anime.duration) / 60))
      : null;

  const videoObjectSchema = hasTrailer
    ? {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: `${animeTitle} Official Trailer`,
        description: `Official HD trailer for ${animeTitle} on AnimeSenpai.`,
        thumbnailUrl: [
          `https://img.youtube.com/vi/${trailerInfo.trailerId}/maxresdefault.jpg`,
          `https://img.youtube.com/vi/${trailerInfo.trailerId}/hqdefault.jpg`,
        ],
        uploadDate: anime.seasonYear ? `${anime.seasonYear}-01-01T00:00:00+00:00` : '2024-01-01T00:00:00+00:00',
        embedUrl: `https://www.youtube.com/embed/${trailerInfo.trailerId}`,
        contentUrl: `https://www.youtube.com/watch?v=${trailerInfo.trailerId}`,
      }
    : null;

  const mediaSchema = {
    '@context': 'https://schema.org',
    '@type': anime.format === 'MOVIE' ? 'Movie' : 'TVSeries',
    name: animeTitle,
    description: cleanSynopsis,
    image: anime.coverImage?.large || anime.coverImage?.extraLarge,
    genre: anime.genres || [],
    numberOfEpisodes: anime.episodes || undefined,
    datePublished: anime.seasonYear ? `${anime.seasonYear}` : undefined,
    url: `${SITE_URL}/anime/${id}`,
    trailer: videoObjectSchema || undefined,
  };

  const trailerDom = hasTrailer
    ? `
      <section aria-label="${escapeHtml(animeTitle)} Official Trailer" class="my-6 p-5 rounded-2xl bg-[#0c0c0f] border border-[#23232b]">
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-sm font-semibold text-white">${escapeHtml(animeTitle)} Official Trailer</h2>
          <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-[#16161b] text-[#818cf8] border border-[#23232b]">1080p HD</span>
        </div>
        <div class="relative w-full aspect-video rounded-xl overflow-hidden bg-black">
          <iframe
            src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailerInfo.trailerId)}?rel=0&modestbranding=1"
            title="${escapeHtml(animeTitle)} Official Trailer"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
            loading="lazy"
            class="w-full h-full border-0"
          ></iframe>
        </div>
      </section>
    `
    : '';

  const animeBodyContent = `
    <main class="min-h-screen bg-[#070709] text-[#f5f5f7] p-4 sm:p-8 max-w-7xl mx-auto space-y-6">
      <article>
        <header class="mb-6">
          <h1 class="text-2xl sm:text-4xl font-black tracking-tight text-white mb-2">${escapeHtml(animeTitle)}</h1>
          <p class="text-xs sm:text-sm text-[#9a9aa6]">
            ${escapeHtml((anime.genres || []).join(' • '))} ${anime.seasonYear ? `• ${anime.seasonYear}` : ''}
          </p>
        </header>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="md:col-span-1">
            ${anime.coverImage?.large ? `<img src="${anime.coverImage.large}" alt="${escapeHtml(animeTitle)} poster" class="w-full rounded-2xl shadow-xl border border-[#23232b]" />` : ''}
          </div>
          <div class="md:col-span-2 space-y-6">
            <div>
              <h2 class="text-xs font-mono uppercase tracking-wider text-[#9a9aa6] mb-2">Synopsis</h2>
              <p class="text-sm text-[#c8c8d2] leading-relaxed">${escapeHtml(cleanSynopsis)}</p>
            </div>
            <section class="p-5 rounded-2xl bg-[#0c0c0f] border border-[#23232b] space-y-2">
              <h2 class="text-sm font-bold text-white">AnimeSenpai Viewing Guide & Time Commitment</h2>
              <p class="text-xs sm:text-sm text-[#c8c8d2] leading-relaxed">
                ${escapeHtml(animeTitle)} (${escapeHtml(anime.format || 'TV')}) is produced by ${escapeHtml(studioName)}${anime.seasonYear ? ` in ${anime.seasonYear}` : ''}. ${estHours ? `Full watch commitment is approximately ${estHours} hours across ${anime.episodes} episodes.` : ''} Genres highlighted include ${escapeHtml((anime.genres || ['Anime']).join(', '))}.
              </p>
              <a href="/guides/complete-anime-watch-order-guide" class="inline-block text-xs font-semibold text-[#818cf8]">View Franchise Watch Order Guides →</a>
            </section>
            ${trailerDom}
          </div>
        </div>
      </article>
    </main>
  `;

  const targetDir = path.join(distDir, 'anime', String(id));
  ensureDir(targetDir);

  const html = buildStaticPage({
    canonicalPath: `/anime/${id}`,
    title: `${animeTitle} • AnimeSenpai`,
    description: pageDesc,
    videoData: hasTrailer ? trailerInfo : null,
    jsonLd: mediaSchema,
    bodyContent: animeBodyContent,
  });

  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
  animeCount++;
}

console.log(`Prerendered ${animeCount} canonical anime detail pages (with editorial viewing guides & trailers)`);

// 4. PRERENDER HOMEPAGE LCP HERO SHELL + RICH EDITORIAL CRAWLER CONTENT INTO dist/index.html
const homeGuidesHtml = guides
  .slice(0, 3)
  .map(
    (g) => `<article class="p-4 rounded-xl bg-[#0c0c0f] border border-[#23232b]">
      <h3 class="text-sm font-bold text-white"><a href="/guides/${escapeHtml(g.slug)}">${escapeHtml(g.title)}</a></h3>
      <p class="text-xs text-[#9a9aa6] mt-1">${escapeHtml(g.excerpt)}</p>
    </article>`
  )
  .join('\n');

const homeHeroHtml = `
  <div class="w-full pb-2 sm:pb-4">
    <section aria-roledescription="carousel" aria-label="Featured anime spotlight" class="hero-adaptive relative w-full overflow-hidden min-h-[470px] min-[400px]:min-h-[510px] sm:min-h-[520px] md:min-h-[560px] lg:min-h-[620px] flex items-end border-b border-[#23232b] bg-[#000000]">
      <div class="hero-bg-container absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <picture class="block w-full h-full">
          <source media="(min-width: 640px)" srcSet="/img/hero/spotlight-desktop.webp" width="1920" height="600" />
          <img src="/img/hero/spotlight-mobile.webp" alt="STEEL BALL RUN JoJo's Bizarre Adventure 2nd - 3rd STAGE anime featured banner" width="420" height="594" loading="eager" decoding="sync" fetchpriority="high" class="hero-img-lcp w-full h-full object-cover object-[center_18%] sm:object-[72%_20%] lg:sm:object-[76%_22%] filter brightness-[0.80] sm:brightness-[0.90] contrast-[1.05] sm:contrast-[1.08]" />
        </picture>
        <div class="absolute inset-0 sm:hidden bg-gradient-to-b from-[#000000]/35 via-[#000000]/15 via-35% to-[#000000]"></div>
        <div class="absolute inset-x-0 bottom-0 h-[66%] sm:hidden bg-gradient-to-t from-[#000000] via-[#000000]/88 to-transparent"></div>
        <div class="hidden sm:block absolute inset-0 bg-gradient-to-r from-[#000000] via-[#000000]/85 via-35% to-transparent to-75%"></div>
        <div class="hidden sm:block absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#000000] via-[#000000]/45 to-transparent"></div>
      </div>
      <div class="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-40 min-[400px]:pt-48 pb-5 sm:py-10 md:py-12 pointer-events-none">
        <div class="max-w-xl lg:max-w-2xl space-y-3 sm:space-y-4 pointer-events-auto">
          <h1 class="text-[1.6rem] min-[400px]:text-[1.85rem] sm:text-3xl md:text-4xl lg:text-[2.85rem] font-extrabold text-white tracking-[-0.035em] leading-[1.12] line-clamp-2 break-words drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)]">
            STEEL BALL RUN JoJo's Bizarre Adventure 2nd - 3rd STAGE
          </h1>
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[11px] sm:text-xs font-medium text-[#c8c8d2] bg-[#121217] px-2.5 py-0.5 rounded-full border border-[#23232b]">Action</span>
            <span class="text-[11px] sm:text-xs font-medium text-[#c8c8d2] bg-[#121217] px-2.5 py-0.5 rounded-full border border-[#23232b]">Adventure</span>
            <span class="text-[11px] sm:text-xs font-medium text-[#c8c8d2] bg-[#121217] px-2.5 py-0.5 rounded-full border border-[#23232b]">Supernatural</span>
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-1 sm:pt-2">
            <a href="/anime/210482" class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#5360e6] text-white">
              View Details
            </a>
            <a href="/guides" class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#16161b] text-white border border-[#23232b]">
              Editorial Guides
            </a>
          </div>
        </div>
      </div>
    </section>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <section class="space-y-4">
        <h2 class="text-xl font-bold text-white">Trending Now & Seasonal Releases</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          ${trendingLinksHtml}
        </div>
      </section>

      <section class="space-y-4">
        <h2 class="text-xl font-bold text-white">AnimeSenpai Editorial Watch Orders & Curated Guides</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          ${homeGuidesHtml}
        </div>
      </section>

      <section class="p-6 rounded-2xl bg-[#0c0c0f] border border-[#23232b] space-y-3">
        <h2 class="text-lg font-bold text-white">Independent Anime Discovery, Tracking & Studio Insights</h2>
        <p class="text-xs sm:text-sm text-[#c8c8d2] leading-relaxed">
          AnimeSenpai brings together live AniList community rankings, seasonal broadcast countdowns, official privacy-enhanced YouTube trailers, and original long-form viewer guides—helping fans navigate multi-season watch orders, avoid watchlist burnout, and maintain portable JSON watchlists with zero mandatory sign-up walls.
        </p>
      </section>
    </main>
    ${STATIC_FOOTER}
  </div>
`;

const homeWithHero = baseHtml.replace('<div id="root"></div>', `<div id="root">${homeHeroHtml}</div>`);
fs.writeFileSync(indexHtmlPath, homeWithHero, 'utf8');
console.log('Injected pre-rendered LCP hero shell + editorial discovery sections into dist/index.html');
