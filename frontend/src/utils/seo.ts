import { useEffect } from 'react';

export const SITE_URL = 'https://www.animesenpai.online';
export const SITE_NAME = 'AnimeSenpai';
export const SITE_OWNER_NAME = 'Purohit Shivam';
export const SITE_OWNER_URL = 'https://www.instagram.com/purohitshivam23/';
export const DEFAULT_OG_IMAGE = 'https://www.animesenpai.online/og-banner.jpg?v=8';
export const DEFAULT_ROBOTS = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

export interface SEOProps {
  title: string;
  description: string;
  keywords?: string;
  canonicalUrl?: string;
  ogType?: 'website' | 'article' | 'video.movie' | 'video.tv_show' | 'video.other';
  ogImage?: string;
  twitterImage?: string;
  twitterCard?: 'summary' | 'summary_large_image' | 'player';
  videoUrl?: string;
  robots?: string;
  jsonLd?: Record<string, any> | Array<Record<string, any>> | null;
}

/**
 * Universal SEO hook for AnimeSenpai.
 * Dynamically updates document.title, canonical link, meta tags, and structured JSON-LD.
 * Cleans up page-specific tags upon unmount or route change.
 */
export function useSEO({
  title,
  description,
  keywords,
  canonicalUrl,
  ogType = 'website',
  ogImage,
  twitterImage,
  twitterCard = 'summary_large_image',
  videoUrl,
  robots = DEFAULT_ROBOTS,
  jsonLd,
}: SEOProps) {
  useEffect(() => {
    // 1. Update Document Title
    document.title = title;

    // Helper to create or update meta tag
    const setMeta = (nameOrProperty: string, value: string, isProperty = false) => {
      const attr = isProperty ? 'property' : 'name';
      let el = document.querySelector(`meta[${attr}="${nameOrProperty}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, nameOrProperty);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    // Helper to create or update link tag
    const setLink = (rel: string, href: string) => {
      let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
      if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', rel);
        document.head.appendChild(el);
      }
      el.setAttribute('href', href);
    };

    // 2. Set Meta Descriptions, Keywords & Robots
    if (description) {
      setMeta('description', description);
      setMeta('og:description', description, true);
      setMeta('twitter:description', description);
    }

    if (keywords) {
      setMeta('keywords', keywords);
    }

    if (title) {
      setMeta('og:title', title, true);
      setMeta('twitter:title', title);
    }

    if (canonicalUrl) {
      setLink('canonical', canonicalUrl);
      setMeta('og:url', canonicalUrl, true);
      setMeta('twitter:url', canonicalUrl);
    }

    setMeta('og:type', ogType, true);
    setMeta('og:site_name', SITE_NAME, true);
    setMeta('author', SITE_OWNER_NAME);
    setMeta('copyright', SITE_OWNER_NAME);
    setLink('author', SITE_OWNER_URL);
    if (ogType === 'article') {
      setMeta('article:author', SITE_OWNER_URL, true);
    }
    setMeta('twitter:card', twitterCard);
    setMeta('robots', robots);
    setMeta('googlebot', robots);

    const imageToUse = ogImage || DEFAULT_OG_IMAGE;
    setMeta('og:image', imageToUse, true);
    setMeta('og:image:alt', title || SITE_NAME, true);
    setMeta('twitter:image', twitterImage || imageToUse);
    setMeta('twitter:image:alt', title || SITE_NAME);

    // Video tags for Google Video Indexing & Rich Cards
    if (videoUrl) {
      setMeta('og:video', videoUrl, true);
      setMeta('og:video:url', videoUrl, true);
      setMeta('og:video:secure_url', videoUrl, true);
      setMeta('og:video:type', 'text/html', true);
      setMeta('og:video:width', '1280', true);
      setMeta('og:video:height', '720', true);
      setMeta('twitter:player', videoUrl);
      setMeta('twitter:player:width', '1280');
      setMeta('twitter:player:height', '720');
    }

    // 3. Inject Dynamic Page-Level Structured Data (JSON-LD)
    let scriptEl = document.getElementById('dynamic-page-jsonld') as HTMLScriptElement | null;
    if (jsonLd) {
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = 'dynamic-page-jsonld';
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(jsonLd, null, 2);
    } else if (scriptEl) {
      scriptEl.remove();
    }

    // 4. Cleanup on unmount
    return () => {
      const existingScript = document.getElementById('dynamic-page-jsonld');
      if (existingScript) existingScript.remove();
      const videoMetaSelectors = [
        'meta[property="og:video"]',
        'meta[property="og:video:url"]',
        'meta[property="og:video:secure_url"]',
        'meta[property="og:video:type"]',
        'meta[property="og:video:width"]',
        'meta[property="og:video:height"]',
        'meta[name="twitter:player"]',
        'meta[name="twitter:player:width"]',
        'meta[name="twitter:player:height"]',
      ];
      videoMetaSelectors.forEach((sel) => {
        const el = document.querySelector(sel);
        if (el) el.remove();
      });
    };
  }, [
    title,
    description,
    keywords,
    canonicalUrl,
    ogType,
    ogImage,
    twitterImage,
    twitterCard,
    videoUrl,
    robots,
    // JSON-LD is serialized for reliable memoization comparison
    JSON.stringify(jsonLd),
  ]);
}
