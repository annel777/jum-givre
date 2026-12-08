import { ImageResponse } from 'next/og';

import { SITE, t } from './i18n';
import type { Glacier, Locale } from './types';

/**
 * Les vignettes de partage, celles qui s'affichent quand on envoie un lien du
 * site dans une conversation.
 *
 * Le site n'en avait aucune : tout lien partagé arrivait sans image, donc sans
 * la moitié de sa surface de clic. Elles sont dessinées ici plutôt que
 * photographiées, parce qu'un dessin reste juste quand la fiche change.
 */

export const TAILLE_VIGNETTE = { width: 1200, height: 630 };
export const TYPE_VIGNETTE = 'image/png';

const CIEL = '#9adcff';
const ENCRE = '#063e6b';
const FRAISE = '#ff8aae';
const FRAISE_FONCE = '#b02350';
const SOLEIL = '#fff89a';
const BLANC = '#ffffff';

/** Le cornet de la marque, redessiné aux dimensions de la vignette. */
function Cornet({ taille }: { taille: number }) {
  return (
    <svg width={taille} height={taille * 1.3} viewBox="0 0 40 52">
      <path
        d="M11 24h18l-9 25z"
        fill={SOLEIL}
        stroke={ENCRE}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M14.2 30h11.6M16.4 37h7.2" stroke="#D9A441" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="20" cy="16.5" r="11" fill={FRAISE} stroke={ENCRE} strokeWidth="2.5" />
      <ellipse
        cx="16"
        cy="12.5"
        rx="3.6"
        ry="2.6"
        fill={BLANC}
        opacity="0.55"
        transform="rotate(-25 16 12.5)"
      />
    </svg>
  );
}

/** Le cadre commun : fond ciel, carte blanche, et le cornet en pied. */
function Cadre({ pied, children }: { pied: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: CIEL,
        padding: 48,
      }}
    >
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 24,
          background: BLANC,
          border: `6px solid ${ENCRE}`,
          borderRadius: 32,
          padding: '48px 56px',
        }}
      >
        {children}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          paddingTop: 28,
        }}
      >
        <Cornet taille={44} />
        <div style={{ fontSize: 34, fontWeight: 700, color: ENCRE }}>{pied}</div>
      </div>
    </div>
  );
}

/** La vignette d'une fiche : le nom, le lieu, et la note si elle existe. */
export function vignetteFiche(g: Glacier, locale: Locale) {
  const d = t(locale);
  const note = g.status === 'teste' && g.taste !== null ? g.taste : null;

  return new ImageResponse(
    (
      <Cadre pied={d.marque}>
        <div style={{ fontSize: 28, fontWeight: 700, color: FRAISE_FONCE, letterSpacing: 1 }}>
          {g.area[locale].toUpperCase()}
        </div>
        <div
          style={{
            fontSize: g.name.length > 22 ? 70 : 86,
            fontWeight: 800,
            color: ENCRE,
            lineHeight: 1.05,
          }}
        >
          {g.name}
        </div>
        {note !== null ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {Array.from({ length: 5 }, (_, i) => (
              <div
                key={i}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  border: `4px solid ${ENCRE}`,
                  background:
                    i + 1 <= note
                      ? FRAISE
                      : i + 0.5 <= note
                        ? `linear-gradient(90deg, ${FRAISE} 50%, ${BLANC} 50%)`
                        : BLANC,
                }}
              />
            ))}
            <div style={{ fontSize: 34, fontWeight: 700, color: ENCRE, paddingLeft: 10 }}>
              {d.fiche.sur5(note)}
            </div>
          </div>
        ) : (
          <div style={{ fontSize: 34, color: FRAISE_FONCE, fontWeight: 700 }}>
            {d.fiche.pasEncoreTeste}
          </div>
        )}
      </Cadre>
    ),
    TAILLE_VIGNETTE,
  );
}

/** La vignette des pages qui ne sont pas des fiches : la marque et sa promesse. */
export function vignetteSite(locale: Locale, titre?: string) {
  const d = t(locale);
  return new ImageResponse(
    (
      <Cadre pied={SITE.domaine.replace(/^https?:\/\//, '')}>
        <div
          style={{ fontSize: 76, fontWeight: 800, color: ENCRE, lineHeight: 1.05 }}
        >
          {titre ?? d.marque}
        </div>
        <div style={{ fontSize: 36, color: FRAISE_FONCE, fontWeight: 700, lineHeight: 1.25 }}>
          {d.baseline}
        </div>
      </Cadre>
    ),
    TAILLE_VIGNETTE,
  );
}
