import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { ExamModeId, LiveNewsArticle } from '../types';

interface FeedSource {
  id: string;
  label: string;
  url: string;
  examModes: ExamModeId[];
  defaultTag: string;
}

// Curated free RSS news sources across the web tailored to each Indian competitive exam & placements
const EXAM_RSS_FEEDS: FeedSource[] = [
  {
    id: 'gn-defence-india',
    label: 'Google News · Indian Defence',
    url: 'https://news.google.com/rss/search?q=(Indian+Army+OR+IAF+OR+Indian+Navy+OR+DRDO+OR+BrahMos+OR+Tejas+OR+Rafale)+when:7d&hl=en-IN&gl=IN&ceid=IN:en',
    examModes: ['cds', 'afcat', 'nda', 'capf'],
    defaultTag: 'DEFENCE',
  },
  {
    id: 'gn-military-exercises',
    label: 'Google News · Military Exercises & Geopolitics',
    url: 'https://news.google.com/rss/search?q=(India+military+exercise+OR+Indo-Pacific+security+OR+defence+acquisition+MoD)+when:14d&hl=en-IN&gl=IN&ceid=IN:en',
    examModes: ['cds', 'afcat', 'nda', 'upsc'],
    defaultTag: 'STRATEGIC',
  },
  {
    id: 'gn-capf-security',
    label: 'Google News · Internal Security & CAPF',
    url: 'https://news.google.com/rss/search?q=(CRPF+OR+BSF+OR+ITBP+OR+CISF+OR+border+security+India+OR+internal+security+MHA)+when:14d&hl=en-IN&gl=IN&ceid=IN:en',
    examModes: ['capf', 'upsc', 'cds'],
    defaultTag: 'INTERNAL SECURITY',
  },
  {
    id: 'gn-upsc-polity-ir',
    label: 'Google News · Polity, Supreme Court & IR',
    url: 'https://news.google.com/rss/search?q=(Supreme+Court+India+constitution+OR+Parliament+bill+India+OR+MEA+India+foreign+policy)+when:7d&hl=en-IN&gl=IN&ceid=IN:en',
    examModes: ['upsc', 'capf', 'cds'],
    defaultTag: 'GS-II POLITY/IR',
  },
  {
    id: 'gn-upsc-economy-env',
    label: 'Google News · Economy, RBI & Environment',
    url: 'https://news.google.com/rss/search?q=(RBI+monetary+policy+OR+India+GDP+economy+OR+ISRO+mission+OR+India+climate+environment)+when:7d&hl=en-IN&gl=IN&ceid=IN:en',
    examModes: ['upsc', 'banking', 'ssc'],
    defaultTag: 'GS-III ECONOMY',
  },
  {
    id: 'gn-ssc-gk',
    label: 'Google News · Awards, Sports & Appointments',
    url: 'https://news.google.com/rss/search?q=(India+national+award+OR+appointed+chairman+India+OR+government+scheme+PIB+India+OR+India+sports+medal)+when:7d&hl=en-IN&gl=IN&ceid=IN:en',
    examModes: ['ssc', 'afcat', 'banking'],
    defaultTag: 'CURRENT AFFAIRS',
  },
  {
    id: 'gn-tech-placements',
    label: 'Google News · Software & AI Engineering',
    url: 'https://news.google.com/rss/search?q=(software+engineering+hiring+India+OR+AI+developer+tools+OR+computer+science+systems)+when:7d&hl=en-IN&gl=IN&ceid=IN:en',
    examModes: ['placement'],
    defaultTag: 'TECH & CAREERS',
  },
];

// Fallback curated intel cards shown immediately if device is completely offline
const OFFLINE_CURATED_INTEL: LiveNewsArticle[] = [
  {
    id: 'offline-def-1',
    title: 'DRDO & IAF Advance Indigenous Tejas Mk1A, Uttam AESA Radar & Astra BVR Ecosystem',
    summary:
      'High-yield CDS/AFCAT focus: Know Tejas Mk1A avionics upgrades, Astra Mk-1/Mk-2 BVR range, and HAL production ramp-up under Atmanirbhar Bharat.',
    source: 'aashi Curated Defence Brief',
    link: 'https://www.drdo.gov.in',
    publishedAt: new Date().toISOString(),
    examModes: ['cds', 'afcat', 'nda'],
    tags: ['IAF', 'DRDO', 'MAKE IN INDIA'],
    isLive: false,
  },
  {
    id: 'offline-def-2',
    title: 'Indian Navy Blue-Water Readiness: INS Vikrant, Arihant-Class SSBNs & Indo-Pacific Escorts',
    summary:
      'Track India\'s Nuclear Triad, Project-75 Kalvari submarines (AIP integration), and naval diplomacy under SAGAR in the Indian Ocean Region.',
    source: 'aashi Curated Maritime Brief',
    link: 'https://www.indiannavy.nic.in',
    publishedAt: new Date().toISOString(),
    examModes: ['cds', 'afcat', 'nda', 'upsc'],
    tags: ['INDIAN NAVY', 'INDO-PACIFIC'],
    isLive: false,
  },
  {
    id: 'offline-capf-1',
    title: 'Border Infrastructure & CIBMS Deployment Along LAC and Western Frontiers',
    summary:
      'CAPF Paper-II & GS-III angle: Smart fencing, anti-drone grids, Vibrant Villages Programme, and BRO high-altitude tunnels.',
    source: 'aashi Security Brief',
    link: 'https://www.mha.gov.in',
    publishedAt: new Date().toISOString(),
    examModes: ['capf', 'upsc', 'cds'],
    tags: ['INTERNAL SECURITY', 'BORDER MGMT'],
    isLive: false,
  },
  {
    id: 'offline-upsc-1',
    title: 'UPSC GS-II & GS-III Focus: Fiscal Consolidation, RBI Inflation Targeting & Federalism',
    summary:
      'Review MPC 4% ± 2% framework, Finance Commission devolution formulas, and recent Supreme Court constitutional bench principles.',
    source: 'aashi UPSC Editorial Brief',
    link: 'https://pib.gov.in',
    publishedAt: new Date().toISOString(),
    examModes: ['upsc', 'banking', 'capf'],
    tags: ['GS-II POLITY', 'GS-III ECONOMY'],
    isLive: false,
  },
  {
    id: 'offline-ssc-1',
    title: 'SSC Rapid Revision: Recent Constitutional Amendments, Ramsar Sites & Major Schemes',
    summary:
      'High-frequency one-liners: Nari Shakti Vandan (106th), GST (101st), PM Surya Ghar, and India\'s latest national awards & sports milestones.',
    source: 'aashi SSC One-Liner Desk',
    link: 'https://pib.gov.in',
    publishedAt: new Date().toISOString(),
    examModes: ['ssc', 'banking', 'afcat'],
    tags: ['ONE-LINER', 'STATIC GK'],
    isLive: false,
  },
];

function stripHtml(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function autoTagArticle(title: string, defaultTag: string): string[] {
  const t = title.toLowerCase();
  const tags = new Set<string>([defaultTag]);
  if (/(iaf|air force|rafale|tejas|sukhoi|fighter|jet|helicopter|prachand)/.test(t)) tags.add('IAF & AVIATION');
  if (/(navy|submarine|ins |maritime|carrier|ocean)/.test(t)) tags.add('INDIAN NAVY');
  if (/(army|artillery|tank|ladakh|siachen|border|lac)/.test(t)) tags.add('INDIAN ARMY');
  if (/(drdo|missile|brahmos|agni|akash|s-400|isro|space)/.test(t)) tags.add('DRDO / SPACE');
  if (/(exercise|malabar|garuda|yudh|quad|shakti)/.test(t)) tags.add('EXERCISE');
  if (/(crpf|bsf|itbp|cisf|ssb|naxal|mha|security)/.test(t)) tags.add('CAPF / SECURITY');
  if (/(supreme court|parliament|bill|constitution|election|governor)/.test(t)) tags.add('GS-II POLITY');
  if (/(rbi|gdp|inflation|budget|economy|bank|sebi)/.test(t)) tags.add('ECONOMY / RBI');
  if (/(award|medal|padma|olympic|cricket|appointed|scheme)/.test(t)) tags.add('ONE-LINER GK');
  return Array.from(tags).slice(0, 3);
}

function parseRssXml(xml: string, source: FeedSource): LiveNewsArticle[] {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xml, 'text/xml');
    const items = Array.from(doc.querySelectorAll('item')).slice(0, 8);

    return items
      .map((item, idx) => {
        const rawTitle = item.querySelector('title')?.textContent || '';
        const link = item.querySelector('link')?.textContent?.trim() || '';
        const pubDate = item.querySelector('pubDate')?.textContent || new Date().toISOString();
        const desc = item.querySelector('description')?.textContent || '';
        const publisher = item.querySelector('source')?.textContent?.trim() || source.label;

        const cleanTitle = stripHtml(rawTitle);
        const cleanSummary = stripHtml(desc).slice(0, 220);

        return {
          id: `${source.id}-${idx}-${cleanTitle.slice(0, 18)}`,
          title: cleanTitle,
          summary: cleanSummary || `Latest ${source.defaultTag} update relevant to your active exam mode.`,
          source: publisher,
          link,
          publishedAt: pubDate,
          examModes: source.examModes,
          tags: autoTagArticle(cleanTitle, source.defaultTag),
          isLive: true,
        };
      })
      .filter((a) => Boolean(a.title && a.link));
  } catch {
    return [];
  }
}

async function fetchXmlText(url: string): Promise<string | null> {
  // 1. Native Windows Electron HTTP (Zero CORS!)
  if (typeof window !== 'undefined' && window.aashiDesktop?.fetchUrl) {
    const res = await window.aashiDesktop.fetchUrl(url);
    if (res.ok && res.text) return res.text;
  }

  // 2. Native Android Capacitor HTTP (Zero CORS!)
  if (Capacitor.isNativePlatform()) {
    try {
      const res = await CapacitorHttp.get({ url });
      if (typeof res.data === 'string') return res.data;
    } catch {
      // fall through
    }
  }

  // 3. Browser / PWA fallback via public CORS-friendly RSS-to-JSON bridge
  try {
    const proxyUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(url)}`;
    const res = await fetch(proxyUrl);
    if (res.ok) {
      const json = await res.json();
      if (json?.status === 'ok' && Array.isArray(json.items)) {
        // Convert rss2json items back into minimal XML so one parser handles everything cleanly
        const itemsXml = json.items
          .slice(0, 8)
          .map(
            (it: { title?: string; link?: string; pubDate?: string; description?: string; author?: string }) =>
              `<item><title><![CDATA[${it.title || ''}]]></title><link>${it.link || ''}</link><pubDate>${it.pubDate || ''}</pubDate><description><![CDATA[${it.description || ''}]]></description><source>${it.author || ''}</source></item>`
          )
          .join('');
        return `<rss><channel>${itemsXml}</channel></rss>`;
      }
    }
  } catch {
    // offline or blocked
  }

  return null;
}

export async function fetchLiveExamIntel(
  activeModes: ExamModeId[]
): Promise<{ articles: LiveNewsArticle[]; liveCount: number }> {
  const effectiveModes: ExamModeId[] =
    activeModes.length > 0 ? activeModes : ['cds', 'afcat'];

  const matchingFeeds = EXAM_RSS_FEEDS.filter((feed) =>
    feed.examModes.some((m) => effectiveModes.includes(m))
  );

  const results = await Promise.all(
    matchingFeeds.map(async (feed) => {
      const xml = await fetchXmlText(feed.url);
      if (!xml) return [];
      return parseRssXml(xml, feed);
    })
  );

  const liveArticles = results.flat();

  // Deduplicate by normalized title prefix
  const seen = new Set<string>();
  const dedupedLive: LiveNewsArticle[] = [];
  for (const art of liveArticles) {
    const key = art.title.toLowerCase().slice(0, 55);
    if (!seen.has(key)) {
      seen.add(key);
      dedupedLive.push(art);
    }
  }

  dedupedLive.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  if (dedupedLive.length > 0) {
    return { articles: dedupedLive, liveCount: dedupedLive.length };
  }

  // Offline fallback filtered by active modes
  const fallback = OFFLINE_CURATED_INTEL.filter((a) =>
    a.examModes.some((m) => effectiveModes.includes(m))
  );
  return {
    articles: fallback.length > 0 ? fallback : OFFLINE_CURATED_INTEL,
    liveCount: 0,
  };
}
