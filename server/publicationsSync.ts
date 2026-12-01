import type { Publication } from '../src/data.ts';

const LAB_PUBLICATIONS_URL = 'https://www.scnu-able.net/publications';
const TARGET_AUTHOR = 'Jinyong Kim';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

interface ParsedCandidate {
  authors: string;
  year: number;
  title: string;
  journal: string;
  details: string;
  links: string[];
}

export interface SyncedPublicationsResult {
  publications: Publication[];
  syncedAt: string;
  sourceUrl: string;
  fetchedCount: number;
  addedCount: number;
  fromCache: boolean;
}

let cachedResult: SyncedPublicationsResult | null = null;
let cachedAtMs = 0;
let inFlightPromise: Promise<SyncedPublicationsResult> | null = null;
const doiResolutionCache = new Map<string, string>();

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\u00a0/g, ' ');
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * HTML 조각 내 이탤릭 요소(<i>, <em>, style="...font-style: italic...")를
 * *학명* 마커로 변환해 AcademicRichText가 이탤릭으로 렌더링할 수 있게 합니다.
 */
function htmlToAcademicRichText(html: string): string {
  const tokenRegex = /(<[^>]+>)/g;
  const parts = html.split(tokenRegex);
  const tagStack: { tagName: string; isItalic: boolean }[] = [];
  let italicDepth = 0;
  let result = '';

  for (const part of parts) {
    if (!part) continue;

    if (part.startsWith('<') && part.endsWith('>')) {
      const isClosing = /^<\s*\//.test(part);
      const isSelfClosing = /\/\s*>$/.test(part) || /^<\s*(?:br|hr|img|meta|link)\b/i.test(part);
      const tagMatch = part.match(/^<\s*\/?\s*([a-z0-9]+)/i);
      const tagName = tagMatch ? tagMatch[1].toLowerCase() : '';

      if (isSelfClosing) {
        if (tagName === 'br') result += ' ';
        continue;
      }

      if (isClosing) {
        for (let i = tagStack.length - 1; i >= 0; i--) {
          if (tagStack[i].tagName === tagName) {
            const removed = tagStack.splice(i, tagStack.length - i);
            for (const entry of removed) {
              if (entry.isItalic) {
                italicDepth = Math.max(0, italicDepth - 1);
                if (italicDepth === 0) {
                  result += '*';
                }
              }
            }
            break;
          }
        }
      } else {
        const isItalicTag =
          tagName === 'i' ||
          tagName === 'em' ||
          /font-style\s*:\s*italic/i.test(part);
        const wasItalic = italicDepth > 0;
        tagStack.push({ tagName, isItalic: isItalicTag });
        if (isItalicTag) {
          italicDepth += 1;
          if (!wasItalic) {
            result += '*';
          }
        }
      }
    } else {
      result += decodeHtmlEntities(part);
    }
  }

  while (italicDepth > 0) {
    italicDepth -= 1;
    if (italicDepth === 0) result += '*';
  }

  return result
    .replace(/\*\s*\*/g, '') // merge adjacent italic spans
    .replace(/\*(\s+)([^*]+?)\*/g, '$1*$2*') // move leading space outside *
    .replace(/\*([^*]+?)(\s+)\*/g, '*$1*$2') // move trailing space outside *
    .replace(/\*\*+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeJournalName(journal: string): string {
  const cleaned = journal
    .replace(/\*/g, '')
    .replace(/[.,\s]+$/g, '')
    .trim();

  if (/^Plant Pathology Journal$/i.test(cleaned)) {
    return 'The Plant Pathology Journal';
  }
  return cleaned;
}

function normalizeTitleForMatch(title: string): string {
  return title
    .replace(/\*([^*]+)\*/g, '$1')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeDoi(doiUrlOrCode?: string): string {
  if (!doiUrlOrCode) return '';
  return doiUrlOrCode
    .trim()
    .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '')
    .toLowerCase();
}

function titleSimilarity(a: string, b: string): number {
  const wordsA = new Set(normalizeTitleForMatch(a).split(' ').filter((w) => w.length > 2));
  const wordsB = new Set(normalizeTitleForMatch(b).split(' ').filter((w) => w.length > 2));
  if (wordsA.size === 0 || wordsB.size === 0) return 0;

  let intersection = 0;
  for (const word of wordsA) {
    if (wordsB.has(word)) intersection += 1;
  }
  const union = new Set([...wordsA, ...wordsB]).size;
  return intersection / union;
}

function containsTargetAuthor(authorsText: string, targetAuthor: string): boolean {
  const escaped = targetAuthor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}\\b`, 'i').test(authorsText);
}

function parsePublicationItem(innerHtml: string, fallbackYear: number): ParsedCandidate | null {
  const plainText = stripTags(innerHtml);
  if (!plainText || plainText.length < 20) return null;

  const links = [...innerHtml.matchAll(/href\s*=\s*"([^"]+)"/gi)].map((m) =>
    decodeHtmlEntities(m[1]).trim()
  );

  // Google Sites에서는 보통 논문 제목 전체가 <a>...</a>로 감싸져 있음
  const anchorMatch = innerHtml.match(/<a\b[^>]*>([\s\S]*?)<\/a>/i);

  let authors = '';
  let year = fallbackYear;
  let title = '';
  let afterTitleHtml = '';

  if (anchorMatch && anchorMatch.index !== undefined) {
    const beforeAnchorHtml = innerHtml.slice(0, anchorMatch.index);
    const titleHtml = anchorMatch[1];
    afterTitleHtml = innerHtml.slice(anchorMatch.index + anchorMatch[0].length);

    let beforeText = stripTags(beforeAnchorHtml).replace(/[.\s]+$/g, '').trim();
    const yearAtEnd = beforeText.match(/(?:^|\.\s*)((?:19|20)\d{2})$/);
    if (yearAtEnd) {
      year = Number(yearAtEnd[1]);
      beforeText = beforeText
        .slice(0, beforeText.length - yearAtEnd[0].length)
        .replace(/[.\s]+$/g, '')
        .trim();
    }

    authors = beforeText;
    title = htmlToAcademicRichText(titleHtml).replace(/[.\s]+$/g, '').trim() + '.';
  } else {
    // 링크가 없는 평문 논문 항목 폴백 파서
    const rich = htmlToAcademicRichText(innerHtml);
    const yearSplit = rich.match(/^([\s\S]*?)\.\s*((?:19|20)\d{2})\.\s*([\s\S]+)$/);
    if (yearSplit) {
      authors = yearSplit[1].trim();
      year = Number(yearSplit[2]);
      const rest = yearSplit[3].trim();
      const firstPeriod = rest.indexOf('. ');
      if (firstPeriod !== -1) {
        title = rest.slice(0, firstPeriod + 1).trim();
        afterTitleHtml = rest.slice(firstPeriod + 2).trim();
      } else {
        title = rest;
      }
    } else {
      return null;
    }
  }

  if (!authors || !title || !containsTargetAuthor(authors, TARGET_AUTHOR)) {
    return null;
  }

  // 저널명 및 서지 세부 정보 추출 (제목 뒤 첫 번째 이탤릭 구간 또는 문장을 저널명으로 인식)
  let journal = '';
  let details = '';

  const afterRich = htmlToAcademicRichText(afterTitleHtml)
    .replace(/^[.\s]+/, '')
    .trim();

  if (afterRich) {
    const italicJournalMatch = afterRich.match(/^\*([^*]+)\*\.?\s*([\s\S]*)$/);
    if (italicJournalMatch) {
      journal = normalizeJournalName(italicJournalMatch[1]);
      details = italicJournalMatch[2].replace(/^[.\s]+/, '').trim();
    } else {
      const periodIdx = afterRich.indexOf('.');
      if (periodIdx !== -1) {
        journal = normalizeJournalName(afterRich.slice(0, periodIdx));
        details = afterRich.slice(periodIdx + 1).trim();
      } else {
        journal = normalizeJournalName(afterRich);
      }
    }
  }

  if (details) {
    details = details.replace(/\.+$/, '').trim();
  }

  return {
    authors: authors.replace(/\s+/g, ' ').trim(),
    year,
    title,
    journal: journal || 'Journal',
    details,
    links,
  };
}

function extractDoiFromUrl(rawUrl: string): string | null {
  if (!rawUrl) return null;

  // 1. Direct doi.org link
  const doiOrgMatch = rawUrl.match(/https?:\/\/(?:dx\.)?doi\.org\/(10\.\d{4,9}\/[^\s?#]+)/i);
  if (doiOrgMatch) {
    return `https://doi.org/${doiOrgMatch[1].replace(/[.,;)]+$/, '')}`;
  }

  // 2. Publisher URLs embedding the DOI path (e.g. tandfonline, wiley, sage, bioRxiv)
  const embeddedDoiMatch = rawUrl.match(/\/(?:doi\/(?:full|abs|pdf|epdf)\/|content\/)(10\.\d{4,9}\/[^\s?#]+)/i);
  if (embeddedDoiMatch) {
    let doi = embeddedDoiMatch[1].replace(/[.,;)]+$/, '');
    // Strip bioRxiv/medRxiv version suffix like v1
    if (/^10\.1101\//.test(doi)) {
      doi = doi.replace(/v\d+$/i, '');
    }
    return `https://doi.org/${doi}`;
  }

  // 3. Nature / Scientific Reports article URLs (e.g. nature.com/articles/s41598-026-78500-7)
  const natureMatch = rawUrl.match(/https?:\/\/(?:www\.)?nature\.com\/articles\/([a-z0-9-]+)(?:[?#]|$)/i);
  if (natureMatch) {
    return `https://doi.org/10.1038/${natureMatch[1]}`;
  }

  return null;
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 6000): Promise<unknown | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'SCNU-Researcher-Portfolio/1.0 (mailto:rlawlsdyd354@naver.com)',
        Accept: 'application/json',
      },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function extractDoiFromArticleMeta(url: string): Promise<string | null> {
  if (!/^https?:\/\//i.test(url)) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; SCNU-Portfolio-Sync/1.0)',
      },
    });
    if (!res.ok) return null;
    const html = (await res.text()).slice(0, 60000);
    const metaMatch = html.match(
      /<meta[^>]+name=["'](?:citation_doi|dc\.identifier|prism\.doi)["'][^>]+content=["']([^"']+)["']/i
    );
    if (metaMatch) {
      const code = metaMatch[1].replace(/^doi:\s*/i, '').trim();
      if (/^10\.\d{4,9}\/\S+$/.test(code)) {
        return `https://doi.org/${code}`;
      }
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function lookupDoiByTitle(plainTitle: string): Promise<string | null> {
  const cleanTitle = plainTitle.replace(/\*([^*]+)\*/g, '$1').replace(/[.\s]+$/, '').trim();
  if (!cleanTitle) return null;

  // 1. Crossref REST API
  const crossrefUrl = `https://api.crossref.org/works?rows=3&query.title=${encodeURIComponent(cleanTitle)}`;
  const crossrefData = (await fetchJsonWithTimeout(crossrefUrl)) as {
    message?: { items?: Array<{ DOI?: string; title?: string[] }> };
  } | null;

  const crossrefItems = crossrefData?.message?.items ?? [];
  for (const item of crossrefItems) {
    const candidateTitle = item.title?.[0];
    if (item.DOI && candidateTitle && titleSimilarity(cleanTitle, candidateTitle) >= 0.78) {
      return `https://doi.org/${item.DOI}`;
    }
  }

  // 2. OpenAlex API fallback
  const openAlexUrl = `https://api.openalex.org/works?search=${encodeURIComponent(cleanTitle)}&per-page=3`;
  const openAlexData = (await fetchJsonWithTimeout(openAlexUrl)) as {
    results?: Array<{ doi?: string; title?: string }>;
  } | null;

  const openAlexItems = openAlexData?.results ?? [];
  for (const item of openAlexItems) {
    if (item.doi && item.title && titleSimilarity(cleanTitle, item.title) >= 0.78) {
      const normalized = item.doi.startsWith('http')
        ? item.doi
        : `https://doi.org/${item.doi}`;
      return normalized;
    }
  }

  return null;
}

async function resolveDoi(candidate: ParsedCandidate): Promise<string> {
  const cacheKey = `${normalizeTitleForMatch(candidate.title)}|${candidate.links[0] ?? ''}`;
  const cached = doiResolutionCache.get(cacheKey);
  if (cached !== undefined) return cached;

  // Step 1: Parse DOI directly from any link on the lab site
  for (const link of candidate.links) {
    const direct = extractDoiFromUrl(link);
    if (direct) {
      doiResolutionCache.set(cacheKey, direct);
      return direct;
    }
  }

  // Step 2: Query Crossref / OpenAlex using paper title
  const apiDoi = await lookupDoiByTitle(candidate.title);
  if (apiDoi) {
    doiResolutionCache.set(cacheKey, apiDoi);
    return apiDoi;
  }

  // Step 3: Try reading citation_doi meta tag from the linked publisher page
  for (const link of candidate.links) {
    const metaDoi = await extractDoiFromArticleMeta(link);
    if (metaDoi) {
      doiResolutionCache.set(cacheKey, metaDoi);
      return metaDoi;
    }
  }

  // Step 4: Keep original article link if it's a valid external URL and no DOI exists
  const fallbackLink = candidate.links.find((l) => /^https?:\/\//i.test(l)) ?? '';
  doiResolutionCache.set(cacheKey, fallbackLink);
  return fallbackLink;
}

function buildPublicationId(year: number, title: string, doi: string): string {
  const doiCode = normalizeDoi(doi);
  if (doiCode) {
    return `sync-${year}-${doiCode.replace(/[^a-z0-9]+/g, '-').slice(0, 48)}`;
  }
  const slug = normalizeTitleForMatch(title)
    .split(' ')
    .slice(0, 5)
    .join('-')
    .slice(0, 40);
  return `sync-${year}-${slug || 'paper'}`;
}

export async function getSyncedPublications(
  basePublications: Publication[],
  options: { forceRefresh?: boolean } = {}
): Promise<SyncedPublicationsResult> {
  const now = Date.now();
  if (!options.forceRefresh && cachedResult && now - cachedAtMs < CACHE_TTL_MS) {
    return { ...cachedResult, fromCache: true };
  }

  if (inFlightPromise && !options.forceRefresh) {
    return inFlightPromise;
  }

  inFlightPromise = (async () => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      let html = '';
      try {
        const response = await fetch(LAB_PUBLICATIONS_URL, {
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; SCNU-Portfolio-Sync/1.0)',
          },
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status} from ${LAB_PUBLICATIONS_URL}`);
        }
        html = await response.text();
      } finally {
        clearTimeout(timer);
      }

      const blockRegex = /<(p|li)\b[^>]*class="[^"]*zfr3Q[^"]*"[^>]*>([\s\S]*?)<\/\1>/gi;
      let currentYear = new Date().getFullYear();
      const candidates: ParsedCandidate[] = [];

      for (const match of html.matchAll(blockRegex)) {
        const tag = match[1].toLowerCase();
        const inner = match[2];
        const plain = stripTags(inner);

        if (/^(19|20)\d{2}$/.test(plain)) {
          currentYear = Number(plain);
          continue;
        }

        if (tag === 'li') {
          const parsed = parsePublicationItem(inner, currentYear);
          if (parsed) {
            candidates.push(parsed);
          }
        }
      }

      // Start with curated entries from src/data.ts so manual formatting/details are preserved
      const merged: Publication[] = basePublications.map((p) => ({ ...p }));
      let addedCount = 0;

      for (const candidate of candidates) {
        const existingMatch = merged.find((existing) => {
          const sameTitle =
            titleSimilarity(existing.title, candidate.title) >= 0.85 ||
            normalizeTitleForMatch(existing.title) === normalizeTitleForMatch(candidate.title);
          if (sameTitle) return true;

          const existingDoi = normalizeDoi(existing.doi);
          if (existingDoi && candidate.links.some((l) => normalizeDoi(l) === existingDoi)) {
            return true;
          }
          return false;
        });

        if (existingMatch) {
          // Fill in missing DOI or details if the curated entry didn't have them yet
          if (!existingMatch.doi?.trim()) {
            const resolved = await resolveDoi(candidate);
            if (resolved) existingMatch.doi = resolved;
          }
          if (!existingMatch.details?.trim() && candidate.details) {
            existingMatch.details = candidate.details;
          }
          continue;
        }

        const resolvedDoi = await resolveDoi(candidate);
        merged.push({
          id: buildPublicationId(candidate.year, candidate.title, resolvedDoi),
          authors: candidate.authors,
          year: candidate.year,
          title: candidate.title,
          journal: candidate.journal,
          details: candidate.details,
          doi: resolvedDoi,
        });
        addedCount += 1;
      }

      merged.sort((a, b) => b.year - a.year);

      const result: SyncedPublicationsResult = {
        publications: merged,
        syncedAt: new Date().toISOString(),
        sourceUrl: LAB_PUBLICATIONS_URL,
        fetchedCount: candidates.length,
        addedCount,
        fromCache: false,
      };

      cachedResult = result;
      cachedAtMs = Date.now();
      return result;
    } catch (error) {
      console.warn('[publications-sync] Failed to sync from SCNU-ABLe:', error);
      if (cachedResult) {
        return { ...cachedResult, fromCache: true };
      }
      return {
        publications: [...basePublications].sort((a, b) => b.year - a.year),
        syncedAt: new Date().toISOString(),
        sourceUrl: LAB_PUBLICATIONS_URL,
        fetchedCount: 0,
        addedCount: 0,
        fromCache: false,
      };
    } finally {
      inFlightPromise = null;
    }
  })();

  return inFlightPromise;
}
