import { TAILLE_VIGNETTE, TYPE_VIGNETTE, vignetteSite } from '@/lib/vignette';

export const size = TAILLE_VIGNETTE;
export const contentType = TYPE_VIGNETTE;

/** Sert à toutes les pages françaises qui n'ont pas la leur : accueil, classement, articles. */
export default async function Image() {
  return vignetteSite('fr');
}
