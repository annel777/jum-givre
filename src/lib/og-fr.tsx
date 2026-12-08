import { TAILLE_VIGNETTE, TYPE_VIGNETTE, vignetteSite } from './vignette';

/**
 * La vignette de partage des pages françaises sans vignette propre.
 *
 * Next ne fait pas descendre un `opengraph-image` aux segments enfants : chaque
 * dossier de route doit poser le sien. Ces trois lignes sont donc réexportées
 * telles quelles par chaque page, plutôt que recopiées.
 */
export const size = TAILLE_VIGNETTE;
export const contentType = TYPE_VIGNETTE;

export default async function Image() {
  return vignetteSite('fr');
}
