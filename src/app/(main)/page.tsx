import { api } from '~/lib/api';
import { transformComic, transformPost } from '~/lib/utils';
import Home from '~/components/ink/home';
import type { Comic } from '~/types/comics';
import type { BlogPost } from '~/types/blog';

export const revalidate = 60;

export default async function Page() {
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

  return <Home comics={comics} posts={posts} />;
}
