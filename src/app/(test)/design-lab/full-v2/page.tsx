import type { Metadata } from 'next';
import { allFontVariables } from '~/components/design-lab/fonts';
import InkLandingV2 from '~/components/design-lab/ink-landing-v2';
import { api } from '~/lib/api';
import { transformComic, transformPost } from '~/lib/utils';
import type { Comic } from '~/types/comics';
import type { BlogPost } from '~/types/blog';
import '~/components/design-lab/lab.css';
import '~/components/design-lab/landing-v2.css';

export const metadata: Metadata = {
  title: 'Ink & Panel — Landing variant v2',
  robots: { index: false, follow: false },
};

// Revalidate so the preview reflects new issues without a rebuild.
export const revalidate = 60;

export default async function DesignLabFullV2Page() {
  let comics: Comic[] = [];
  let posts: BlogPost[] = [];

  try {
    const [comicsRes, postsRes] = await Promise.all([
      api.getComics({ status: 'published', limit: '7', sort: '-createdAt' }),
      api.getBlogPosts({ status: 'published', limit: '3' }),
    ]);
    if (comicsRes.success && Array.isArray(comicsRes.data)) {
      comics = comicsRes.data.map(transformComic);
    }
    if (postsRes.success && Array.isArray(postsRes.data)) {
      posts = postsRes.data.map(transformPost);
    }
  } catch {
    // Render the shell without content if the API is unavailable.
  }

  return (
    <div className={allFontVariables}>
      <InkLandingV2 initialComics={comics} initialPosts={posts} />
    </div>
  );
}
