import { slugsArticles } from '@/lib/articles';

export { size, contentType, default } from '@/lib/og-en';

export function generateStaticParams() {
  return slugsArticles().map((slug) => ({ slug }));
}
