import type { ApiBlogPostResponse, BlogPost } from '~/types/blog';
import { formatDateLong } from '~/lib/editorial';
import { transformPost } from '~/lib/utils';

/**
 * Maps an API post to the view model and keeps `publishedAt` from the API
 * (`transformPost` drops it), so ordering and displayed dates use the
 * publication date rather than the record's creation time.
 */
export function postFromApi(apiPost: ApiBlogPostResponse): BlogPost {
  const post = transformPost(apiPost);
  return {
    ...post,
    publishedAt: apiPost.publishedAt ? new Date(apiPost.publishedAt).toISOString() : post.publishedAt,
  };
}

/** Publication timestamp for ordering entries newest first. */
export function postTimestamp(post: BlogPost): number {
  const value = post.publishedAt ?? post.createdAt;
  const time = value ? new Date(value).getTime() : NaN;
  return Number.isNaN(time) ? 0 : time;
}

/** "23 December 2025" for a post, or '' when the date is missing. */
export function postDateLong(post: BlogPost): string {
  return formatDateLong(post.publishedAt ?? post.createdAt ?? null);
}

/** Newest first; entries without a date go last. */
export function sortPostsNewestFirst(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort((a, b) => postTimestamp(b) - postTimestamp(a));
}
