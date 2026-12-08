import { BONUS_KEYS } from './types';
import type { BonusKey, Glacier, Locale, Niveau, Size, Unite, Welcome } from './types';

/**
 * « Cannes (Le Suquet) », mais « Juan-les-Pins » tout court quand le quartier
 * se confond avec la ville : une parenthèse qui répète ne dit rien.
 */
function lieuLisible(ville: string, quartier: string): string {
  const q = quartier.trim();
  return q && q !== ville.trim() ? `${ville} (${q})` : ville;
}

/** La limite au-delà de laquelle Google tronque la description d'un résultat. */
const DESCRIPTION_MAX = 155;

/**
 * La description d'une fiche, assemblée à partir des seules choses qu'elle
 * contient vraiment.
 *
 * Le gabarit d'avant annonçait sur toutes les fiches « notre note sur le goût,
 * la taille des boules, le prix d'une boule, les parfums goûtés et le topping
 * qu'on a adoré », y compris sur les huit fiches encore vides. C'est le texte
 * que Google affiche sous le lien : il promettait ce qui n'était pas là. Ici
 * chaque morceau est conditionnel, et on s'arrête avant la troncature.
 */
function descriptionFiche(g: Glacier, locale: Locale): string {
  const fr = locale === 'fr';
  const lieu = lieuLisible(g.city, g.area[locale]);
  const tete = fr ? `${g.name}, glacier à ${lieu}` : `${g.name}, ice cream shop in ${lieu}`;

  if (g.status !== 'teste') {
    // On n'annonce une rubrique que si la fiche la porte : la plupart des
    // glaciers à tester n'ont ni horaires ni GPS.
    const quoi = [fr ? 'son adresse' : 'its address'];
    if (g.hours[locale].trim()) quoi.push(fr ? 'ses horaires' : 'its opening hours');
    if (g.coords) quoi.push(fr ? 'sa place sur la carte du guide' : 'its place on the guide’s map');
    const liste =
      quoi.length > 1
        ? `${quoi.slice(0, -1).join(', ')} ${fr ? 'et' : 'and'} ${quoi[quoi.length - 1]}`
        : quoi[0];
    return fr
      ? `${tete} : pas encore goûté par les jumeaux. On y trouve déjà ${liste}.`
      : `${tete}: not tasted yet by the twins. You will already find ${liste}.`;
  }

  const faits: string[] = [];
  if (g.taste !== null) {
    const n = fr ? g.taste.toString().replace('.', ',') : g.taste.toString();
    faits.push(fr ? `noté ${n} sur 5 pour le goût` : `rated ${n} out of 5 for taste`);
  }
  if (g.price !== null) {
    const unite = g.priceUnit ? ` ${fr ? UNITE_FR[g.priceUnit] : UNITE_EN[g.priceUnit]}` : '';
    faits.push(`${prixLisible(g.price, locale)}${unite}`);
  } else if (g.priceLevel !== null) {
    // Faute d'euros relevés, l'étiquette reste une information de la fiche.
    faits.push(fr ? `prix ${NIVEAU_FR[g.priceLevel]}` : `${NIVEAU_EN[g.priceLevel]} prices`);
  }
  if (g.flavourCount !== null) {
    faits.push(
      fr ? `${g.flavourCount} parfums proposés` : `${g.flavourCount} flavours on offer`,
    );
  }
  if (g.flavours[locale].length > 0) {
    const deux = g.flavours[locale].slice(0, 2).join(fr ? ' et ' : ' and ');
    faits.push(fr ? `on a goûté ${deux}` : `we tried ${deux}`);
  }
  if (g.topping[locale].trim()) {
    faits.push(`${fr ? 'topping' : 'topping'} : ${g.topping[locale]}`);
  }

  if (faits.length === 0) {
    return fr
      ? `${tete}, testé par les jumeaux.`
      : `${tete}, tasted by the twins.`;
  }

  // On empile tant qu'on tient dans la limite, pour ne pas finir sur un mot coupé.
  let texte = `${tete} : ${faits[0]}`;
  if (!fr) texte = `${tete}: ${faits[0]}`;
  for (const f of faits.slice(1)) {
    if (texte.length + f.length + 3 > DESCRIPTION_MAX) break;
    texte += `, ${f}`;
  }
  return `${texte}.`;
}

/** L'étiquette prix, dite dans une phrase. */
const NIVEAU_FR: Record<Niveau, string> = {
  'pas-cher': 'pas cher',
  norme: 'dans la norme',
  cher: 'élevé',
};
const NIVEAU_EN: Record<Niveau, string> = {
  'pas-cher': 'cheap',
  norme: 'average',
  cher: 'high',
};

/** Ce qu'un prix achète, dit dans une phrase. */
const UNITE_FR: Record<Unite, string> = {
  boule: 'la boule',
  pot: 'le pot',
  cornet: 'le cornet',
};
const UNITE_EN: Record<Unite, string> = {
  boule: 'a scoop',
  pot: 'a cup',
  cornet: 'a cone',
};

export const LOCALES: Locale[] = ['fr', 'en'];

/** Les pages du site, avec leur adresse dans chaque langue. */
export const ROUTES = {
  home: { fr: '/', en: '/en/' },
  fiche: { fr: '/glaciers/', en: '/en/ice-cream/' },
  ranking: { fr: '/classement/', en: '/en/ranking/' },
  articles: { fr: '/articles/', en: '/en/articles/' },
  method: { fr: '/notre-methode/', en: '/en/our-method/' },
  about: { fr: '/qui-sommes-nous/', en: '/en/about/' },
  legal: { fr: '/mentions-legales/', en: '/en/legal-notice/' },
  privacy: { fr: '/confidentialite/', en: '/en/privacy/' },
} as const;

export type RouteKey = keyof typeof ROUTES;

export function chemin(key: RouteKey, locale: Locale, slug?: string): string {
  return slug ? `${ROUTES[key][locale]}${slug}/` : ROUTES[key][locale];
}

export function autreLangue(locale: Locale): Locale {
  return locale === 'fr' ? 'en' : 'fr';
}

export const SITE = {
  domaine: 'https://jumeauxgivres.fr',
  // L'adresse de contact est gardée en deux morceaux : recollée en clair ici,
  // le minifieur l'écrirait entière dans le bundle, où un robot la lirait.
  // Le composant Courriel les rassemble, à l'exécution seulement.
  contactUtilisateur: 'studio',
  contactDomaine: 'leroy.cool',
} as const;

type Dict = {
  marque: string;
  baseline: string;
  descriptionSite: string;
  langue: string;
  versLautreLangue: string;
  nav: Record<RouteKey, string>;
  accueil: {
    titre: string;
    intro: string;
    carteTitre: string;
    carteIntro: string;
    dernieresFiches: string;
    voirClassement: string;
  };
  carte: {
    sansCoords: (n: number) => string;
    vide: string;
    attribution: string;
  };
  fiche: {
    depuis: (annee: number) => string;
    aSavoir: string;
    notreNote: string;
    coupDoeil: string;
    gout: string;
    taille: string;
    prix: string;
    prixInconnu: string;
    accueil: string;
    bonusTitre: string;
    parfums: string;
    aime: string;
    pasAime: string;
    topping: string;
    avisJumeaux: string;
    infos: string;
    horaires: string;
    telephone: string;
    siteWeb: string;
    gpsManquant: string;
    verifie: (date: string) => string;
    dateInconnue: string;
    pasEncoreTeste: string;
    sur5: (n: number) => string;
    description: (g: Glacier) => string;
    bacs: (n: number) => string;
    obtenu: string;
    nonObtenu: string;
  };
  classement: {
    titre: string;
    intro: string;
    filtrer: string;
    tous: string;
    prixMax: string;
    jusqua: (prix: string) => string;
    resultats: (n: number) => string;
    aucun: string;
    grille: string;
    glacierCol: string;
    rangOrdre: (n: number) => string;
    nonRenseigne: string;
    surTotal: (n: number) => string;
    defile: string;
  };
  articles: {
    titre: string;
    intro: string;
    misAJour: (date: string) => string;
    fichesCitees: string;
    aLire: string;
    aucun: string;
    conseil: string;
  };
  echelles: {
    size: Record<Size, string>;
    welcome: Record<Welcome, string>;
    niveau: Record<Niveau, string>;
    unite: Record<Unite, string>;
    uniteCourte: Record<Unite, string>;
    bonus: Record<BonusKey, string>;
  };
  pied: {
    independance: string;
  };
};

const fr: Dict = {
  marque: 'Les Jumeaux Givrés',
  baseline: 'Les glaciers de Cannes, goûtés et notés par deux jumeaux de 10 ans',
  descriptionSite:
    'Le guide des glaciers de Cannes : boules, cornets, parfums et toppings goûtés et notés par deux jumeaux de 10 ans. Carte, classement et fiches, sans publicité ni partenariat.',
  langue: 'Langue',
  versLautreLangue: 'English',
  nav: {
    home: 'Accueil',
    fiche: 'Glaciers',
    ranking: 'Classement',
    articles: 'Articles',
    method: 'Notre méthode',
    about: 'Qui sommes-nous',
    legal: 'Mentions légales',
    privacy: 'Confidentialité',
  },
  accueil: {
    titre: 'Le guide des glaciers de Cannes',
    intro:
      'Deux jumeaux de 10 ans goûtent les glaciers de Cannes et les notent avec leur propre grille. Les glaces sont payées par la famille, il n’y a aucun partenariat.',
    carteTitre: 'La carte des glaciers',
    carteIntro: 'Les cornets roses sont déjà testés, les bleus attendent leur tour.',
    dernieresFiches: 'Les dernières fiches',
    voirClassement: 'Voir le classement complet',
  },
  carte: {
    sansCoords: (n) =>
      `${n} ${n > 1 ? 'glaciers ne sont pas encore placés' : 'glacier n’est pas encore placé'} sur la carte : coordonnées à relever.`,
    vide: 'Aucun glacier n’est encore placé sur la carte. Les cornets apparaîtront dès que les adresses seront relevées.',
    attribution:
      'Fond de carte &copy; <a href="https://www.openstreetmap.org/copyright">contributeurs OpenStreetMap</a>',
  },
  fiche: {
    depuis: (annee) => `Glacier depuis ${annee}`,
    aSavoir: 'Bon à savoir',
    notreNote: 'Notre note',
    coupDoeil: 'En un coup d’œil',
    gout: 'Goût',
    taille: 'Taille',
    prix: 'Prix',
    prixInconnu: 'Prix à relever',
    accueil: 'Accueil',
    bonusTitre: 'Points bonus',
    parfums: 'Parfums goûtés',
    aime: 'On a aimé',
    pasAime: 'On n’a pas aimé',
    topping: 'Le topping qu’on a adoré',
    avisJumeaux: 'L’avis des jumeaux',
    infos: 'Infos pratiques',
    horaires: 'Horaires',
    telephone: 'Téléphone',
    siteWeb: 'Site',
    gpsManquant: 'GPS : à renseigner pour le marqueur de la carte',
    verifie: (date) => `Infos vérifiées en ${date}, à confirmer sur place.`,
    dateInconnue: 'Date de visite à renseigner. Les infos sont à confirmer sur place.',
    pasEncoreTeste: 'Ce glacier n’est pas encore testé. Les jumeaux y passeront bientôt.',
    sur5: (n) => `${n.toString().replace('.', ',')} boules sur 5`,
    description: (g) => descriptionFiche(g, 'fr'),
    bacs: (n) => `${n} parfums proposés`,
    obtenu: 'Obtenu : ',
    nonObtenu: 'Non obtenu : ',
  },
  classement: {
    titre: 'Le classement',
    intro:
      `Tous les glaciers testés, du plus au moins aimé. Le classement additionne le goût, sur 5, et les points bonus, sur ${BONUS_KEYS.length}.`,
    filtrer: 'Filtrer',
    tous: 'Tous',
    prixMax: 'Prix maximum',
    jusqua: (prix) => `Jusqu'à ${prix}`,
    resultats: (n) => `${n} ${n > 1 ? 'glaciers' : 'glacier'}`,
    aucun: 'Aucun glacier ne correspond à ce filtre.',
    grille: 'La grille de comparaison',
    glacierCol: 'Glacier',
    rangOrdre: (n) => `Numéro ${n} du classement`,
    nonRenseigne: 'Non renseigné',
    surTotal: (n) => `points bonus sur ${n}`,
    defile: 'Le tableau se fait glisser vers la droite.',
  },
  articles: {
    titre: 'Les articles',
    intro:
      'Les glaces, les mots pour en parler, les techniques et les histoires qu’il y a derrière. Un article par semaine, en français et en anglais.',
    misAJour: (date) => `Mis à jour en ${date}`,
    fichesCitees: 'Les glaciers cités dans cet article',
    aLire: 'À lire aussi',
    aucun: 'Le premier article arrive bientôt.',
    conseil: 'Le conseil de glacier',
  },
  echelles: {
    size: { mini: 'Mini', normale: 'Normale', geante: 'Géante' },
    welcome: { bof: 'Bof', sympa: 'Sympa', super: 'Super' },
    niveau: { 'pas-cher': 'Pas cher', norme: 'Dans la norme', cher: 'Cher' },
    unite: { boule: 'la boule', pot: 'le pot', cornet: 'le cornet' },
    uniteCourte: { boule: 'boule', pot: 'pot', cornet: 'cornet' },
    bonus: {
      'bien-place': 'Bien placé',
      terrasse: 'Terrasse',
      assis: 'On peut s’asseoir',
      deco: 'Déco et univers',
      choix: 'Beaucoup de parfums',
      originaux: 'Parfums originaux',
      gouter: 'On peut goûter avant',
      light: 'Options light, vegan, sans sucre',
    },
  },
  pied: {
    independance: 'Glaces payées par la famille, aucun partenariat.',
  },
};

const en: Dict = {
  marque: 'The Frozen Twins',
  baseline: 'The ice cream shops of Cannes, tasted and rated by two ten-year-old twins',
  descriptionSite:
    'A guide to the ice cream shops of Cannes: scoops, cones, flavours and toppings tasted and rated by two ten-year-old twins. Map, ranking and reviews, with no ads and no partnerships.',
  langue: 'Language',
  versLautreLangue: 'Français',
  nav: {
    home: 'Home',
    fiche: 'Ice cream shops',
    ranking: 'Ranking',
    articles: 'Articles',
    method: 'Our method',
    about: 'About',
    legal: 'Legal notice',
    privacy: 'Privacy',
  },
  accueil: {
    titre: 'A guide to the ice cream shops of Cannes',
    intro:
      'Two ten-year-old twins taste the ice cream shops of Cannes and rate them with their own scale. The family pays for every scoop, and there are no partnerships.',
    carteTitre: 'The map',
    carteIntro: 'Pink cones are already tasted, blue ones are still waiting.',
    dernieresFiches: 'Latest reviews',
    voirClassement: 'See the full ranking',
  },
  carte: {
    sansCoords: (n) =>
      `${n} ${n > 1 ? 'shops are' : 'shop is'} not on the map yet: coordinates still to be recorded.`,
    vide: 'No shop is on the map yet. The cones will appear as soon as the addresses are recorded.',
    attribution:
      'Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
  },
  fiche: {
    depuis: (annee) => `Making ice cream since ${annee}`,
    aSavoir: 'Good to know',
    notreNote: 'Our rating',
    coupDoeil: 'At a glance',
    gout: 'Taste',
    taille: 'Size',
    prix: 'Price',
    prixInconnu: 'Price still to be recorded',
    accueil: 'Welcome',
    bonusTitre: 'Bonus points',
    parfums: 'Flavours tasted',
    aime: 'What we liked',
    pasAime: 'What we did not like',
    topping: 'The topping we loved',
    avisJumeaux: 'What the twins say',
    infos: 'Practical information',
    horaires: 'Opening hours',
    telephone: 'Phone',
    siteWeb: 'Website',
    gpsManquant: 'GPS: still to be recorded for the map marker',
    verifie: (date) => `Checked in ${date}, please confirm on site.`,
    dateInconnue: 'Visit date still to be recorded. Please confirm the details on site.',
    pasEncoreTeste: 'This shop has not been tasted yet. The twins will drop by soon.',
    sur5: (n) => `${n} scoops out of 5`,
    description: (g) => descriptionFiche(g, 'en'),
    bacs: (n) => `${n} flavours on offer`,
    obtenu: 'Earned: ',
    nonObtenu: 'Not earned: ',
  },
  classement: {
    titre: 'The ranking',
    intro:
      `Every shop we tasted, from most to least loved. The ranking adds taste, out of 5, and bonus points, out of ${BONUS_KEYS.length}.`,
    filtrer: 'Filter',
    tous: 'All',
    prixMax: 'Maximum price',
    jusqua: (prix) => `Up to ${prix}`,
    resultats: (n) => `${n} ${n > 1 ? 'shops' : 'shop'}`,
    aucun: 'No shop matches this filter.',
    grille: 'The comparison grid',
    glacierCol: 'Shop',
    rangOrdre: (n) => `Number ${n} in the ranking`,
    nonRenseigne: 'Not recorded',
    surTotal: (n) => `bonus points out of ${n}`,
    defile: 'Drag the table sideways to see every column.',
  },
  articles: {
    titre: 'Articles',
    intro:
      'Ice cream, the words for it, the techniques and the stories behind them. One article a week, in French and in English.',
    misAJour: (date) => `Updated in ${date}`,
    fichesCitees: 'The shops mentioned in this article',
    aLire: 'Read next',
    aucun: 'The first article is coming soon.',
    conseil: 'An ice cream maker’s tip',
  },
  echelles: {
    size: { mini: 'Small', normale: 'Regular', geante: 'Giant' },
    welcome: { bof: 'Meh', sympa: 'Nice', super: 'Great' },
    niveau: { 'pas-cher': 'Cheap', norme: 'Average', cher: 'Expensive' },
    unite: { boule: 'one scoop', pot: 'one cup', cornet: 'one cone' },
    uniteCourte: { boule: 'scoop', pot: 'cup', cornet: 'cone' },
    bonus: {
      'bien-place': 'Good spot',
      terrasse: 'Terrace',
      assis: 'Somewhere to sit',
      deco: 'Decor and atmosphere',
      choix: 'Lots of flavours',
      originaux: 'Unusual flavours',
      gouter: 'You can taste first',
      light: 'Light, vegan, sugar-free options',
    },
  },
  pied: {
    independance: 'Every scoop paid for by the family, no partnerships.',
  },
};

const DICTS: Record<Locale, Dict> = { fr, en };

export function t(locale: Locale): Dict {
  return DICTS[locale];
}

/** Affiche 3.5 comme « 3,50 € » ou « €3.50 ». */
export function prixLisible(euros: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    style: 'currency',
    currency: 'EUR',
  }).format(euros);
}

/** Affiche « +33497067261 » comme « 04 97 06 72 61 ». Le lien tel: garde le format international. */
export function telephoneLisible(e164: string): string {
  const fr = e164.match(/^\+33(\d{9})$/);
  if (!fr) return e164;
  return `0${fr[1]}`.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
}

/** Affiche « 2026-09 » comme « septembre 2026 » ou « September 2026 ». */
export function moisLisible(iso: string, locale: Locale): string {
  const [annee, mois] = iso.split('-');
  const d = new Date(Number(annee), Number(mois) - 1, 1);
  return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    month: 'long',
    year: 'numeric',
  }).format(d);
}
