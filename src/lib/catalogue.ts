/**
 * Catalogue view models (docs/design/direction.md §9).
 *
 * Server-side loader that merges the CMS (comics + titles endpoints) with the
 * editorial overlay in `~/content/catalogue`. Pages consume `Catalogue`,
 * `SeriesView` and `IssueView` and never format raw API fields themselves.
 *
 * Call `getCatalogue()` from server components only.
 */
import { api } from '~/lib/api';
import { transformComic } from '~/lib/utils';
import { ISSUE_CONTENT, SERIES_CONTENT, type KeyArt } from '~/content/catalogue';
import {
  buildCredits,
  cleanSynopsis,
  firstSentence,
  formatAgeRating,
  formatCatalogueNumber,
  formatCatalogueRange,
  formatGenre,
  formatIssueNo,
  formatIssueTitle,
  formatReadTime,
  type Credit,
} from '~/lib/editorial';
import type { Comic } from '~/types/comics';

export type IssueStatus = 'new' | 'out-now' | 'forthcoming';

export interface IssueView {
  /** CMS id; needed for likes, bookmarks and reading progress. */
  id?: string;
  slug: string;
  seriesSlug: string;
  seriesTitle: string;
  issueNumber: number;
  /** 1, 2, 3 … — see formatCatalogueNumber for "RB 001". */
  catalogueNumber: number;
  /** "RB 003" */
  catalogueLabel: string;
  /** "No. 01" */
  noLabel: string;
  /** "Breach · No. 02" */
  title: string;
  coverImage: string;
  /** Cleaned synopsis (sentence case, no hard line breaks). */
  synopsis: string;
  /** One sentence for the cover story; falls back to the logline, then the first sentence of the synopsis. */
  coverLine: string;
  pages?: number;
  /** "About 5 minutes", or '' when unknown. */
  readTime: string;
  publishedAt?: string;
  /** "All ages" / "13+" */
  ageLabel: string;
  genres: string[];
  credits: Credit[];
  status: IssueStatus;
  likes?: number;
  processingStatus?: Comic['processingStatus'];
  pagesTotal?: number;
  pagesProcessed?: number;
}

export interface SeriesView {
  slug: string;
  title: string;
  logline: string;
  keyArt?: KeyArt;
  status: 'ongoing' | 'complete';
  genres: string[];
  /** Ascending by issue number. */
  issues: IssueView[];
  first: IssueView;
  latest: IssueView;
  /** "RB 001–002" */
  catalogueRange: string;
}

export interface Catalogue {
  /** Newest series first (by latest catalogue number). */
  series: SeriesView[];
  /** Every issue, ascending by catalogue number. */
  issues: IssueView[];
  /** The most recently catalogued issue, or null when the catalogue is empty. */
  latestIssue: IssueView | null;
  totals: { series: number; issues: number; pages: number };
}

const toIssueView = (
  comic: Comic,
  seriesSlug: string,
  seriesTitle: string,
  fallbackNumber: number,
): IssueView => {
  const content = ISSUE_CONTENT[comic.slug];
  const catalogueNumber = content?.catalogueNumber ?? fallbackNumber;
  const issueNumber = comic.issueNumber ?? 1;
  const synopsis = cleanSynopsis(comic.description);
  const seriesContent = SERIES_CONTENT[seriesSlug];
  return {
    id: comic.id === '' ? undefined : comic.id,
    slug: comic.slug,
    seriesSlug,
    seriesTitle,
    issueNumber,
    catalogueNumber,
    catalogueLabel: formatCatalogueNumber(catalogueNumber),
    noLabel: formatIssueNo(issueNumber),
    title: formatIssueTitle(seriesTitle, issueNumber),
    coverImage: comic.coverImage,
    synopsis,
    coverLine: content?.coverLine ?? seriesContent?.logline ?? firstSentence(synopsis),
    pages: comic.totalPages,
    readTime: formatReadTime(comic.readTime),
    publishedAt: comic.publishedAt,
    ageLabel: formatAgeRating(comic.ageRating),
    genres: (comic.genres ?? []).map((g) => formatGenre(g.name)),
    credits:
      seriesContent?.credits ??
      buildCredits({
        writer: comic.writer,
        artist: comic.artist,
        colorist: comic.colorist,
        letterer: comic.letterer,
      }),
    status: 'out-now',
    likes: comic.likes,
    processingStatus: comic.processingStatus,
    pagesTotal: comic.pagesTotal,
    pagesProcessed: comic.pagesProcessed,
  };
};

/** Loads and assembles the whole catalogue. Resolves to an empty catalogue if the API is unreachable. */
export async function getCatalogue(): Promise<Catalogue> {
  const empty: Catalogue = { series: [], issues: [], latestIssue: null, totals: { series: 0, issues: 0, pages: 0 } };

  try {
    const [comicsRes, titlesRes] = await Promise.all([
      api.getComics({ status: 'published', limit: '100' }),
      api.getComicTitles(),
    ]);
    if (!comicsRes.success || !Array.isArray(comicsRes.data)) return empty;

    const comics = comicsRes.data.map(transformComic);
    const bySlug = new Map(comics.map((c) => [c.slug, c]));
    const titles = titlesRes.success && Array.isArray(titlesRes.data) ? titlesRes.data : [];

    // Fallback numbers for issues the overlay does not know yet: continue after the highest assigned number,
    // in order of creation.
    let nextNumber = Math.max(0, ...Object.values(ISSUE_CONTENT).map((c) => c.catalogueNumber)) + 1;
    const fallbackFor = new Map<string, number>();
    [...comics]
      .sort((a, b) => (a.publishedAt ?? '').localeCompare(b.publishedAt ?? ''))
      .forEach((c) => {
        if (!ISSUE_CONTENT[c.slug]) fallbackFor.set(c.slug, nextNumber++);
      });

    // Group: prefer the CMS title grouping; any comic not in a title becomes its own series.
    const claimed = new Set<string>();
    const series: SeriesView[] = [];

    const addSeries = (slug: string, title: string, issueComics: Comic[], genres: string[]) => {
      if (issueComics.length === 0) return;
      const issues = issueComics
        .map((c) => toIssueView(c, slug, title, fallbackFor.get(c.slug) ?? 0))
        .sort((a, b) => a.issueNumber - b.issueNumber);
      const content = SERIES_CONTENT[slug];
      const first = issues[0]!;
      const latest = issues[issues.length - 1]!;
      series.push({
        slug,
        title,
        logline: content?.logline ?? firstSentence(first.synopsis),
        keyArt: content?.keyArt,
        status: content?.status ?? 'ongoing',
        genres,
        issues,
        first,
        latest,
        catalogueRange: formatCatalogueRange(issues.map((i) => i.catalogueNumber)),
      });
    };

    for (const t of titles) {
      const slugs = t.issueSlugs && t.issueSlugs.length > 0 ? t.issueSlugs : [t.slug];
      const members = slugs.map((s) => bySlug.get(s)).filter((c): c is Comic => Boolean(c));
      members.forEach((c) => claimed.add(c.slug));
      addSeries(t.slug, t.seriesTitle, members, (t.genres ?? []).map((g) => formatGenre(g.name)));
    }
    for (const c of comics) {
      if (claimed.has(c.slug)) continue;
      addSeries(c.slug, c.seriesTitle ?? c.title, [c], (c.genres ?? []).map((g) => formatGenre(g.name)));
    }

    const issues = series.flatMap((s) => s.issues).sort((a, b) => a.catalogueNumber - b.catalogueNumber);
    const latestIssue = issues[issues.length - 1] ?? null;
    if (latestIssue) latestIssue.status = 'new';

    series.sort((a, b) => b.latest.catalogueNumber - a.latest.catalogueNumber);

    return {
      series,
      issues,
      latestIssue,
      totals: {
        series: series.length,
        issues: issues.length,
        pages: issues.reduce((sum, i) => sum + (i.pages ?? 0), 0),
      },
    };
  } catch {
    return empty;
  }
}

/** Finds an issue and its series by issue slug. */
export function findIssue(
  catalogue: Catalogue,
  slug: string,
): { issue: IssueView; series: SeriesView } | null {
  for (const series of catalogue.series) {
    const issue = series.issues.find((i) => i.slug === slug);
    if (issue) return { issue, series };
  }
  return null;
}

/** The issue after `issue` in its series, if any. */
export function nextIssueInSeries(series: SeriesView, issue: IssueView): IssueView | null {
  const index = series.issues.findIndex((i) => i.slug === issue.slug);
  return index >= 0 ? (series.issues[index + 1] ?? null) : null;
}
