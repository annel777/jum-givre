import { notFound } from 'next/navigation';

import { glacierParSlug, tousLesGlaciers } from '@/lib/glaciers';
import { TAILLE_VIGNETTE, TYPE_VIGNETTE, vignetteFiche } from '@/lib/vignette';

export const size = TAILLE_VIGNETTE;
export const contentType = TYPE_VIGNETTE;

export function generateStaticParams() {
  return tousLesGlaciers().map((g) => ({ slug: g.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const glacier = glacierParSlug(slug);
  if (!glacier) notFound();
  return vignetteFiche(glacier, 'en');
}
