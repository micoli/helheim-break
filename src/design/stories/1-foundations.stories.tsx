import {
  Divider,
  EMBLEMS,
  Emblem,
  type EmblemName,
  FRAMES,
  Frame,
  Grid,
  Heading,
  ICONS,
  Icon,
  type IconName,
  Stack,
  Text,
} from '../index.ts'
import { ContrastPairs } from './ContrastPairs.tsx'
import styles from './Page.module.css'
import { Page } from './Page.tsx'
import { Section } from './Section.tsx'

export default { title: '1. Fondations' }

const PALETTES = {
  'Nuit : les surfaces': ['--night-950', '--night-900', '--night-800', '--night-700', '--night-600'],
  'Or : cadres, titres et choix': ['--gold-300', '--gold-400', '--gold-500', '--gold-600', '--gold-700'],
  'Os : les textes': ['--bone-100', '--bone-300', '--bone-500'],
  'Glace, braise et parchemin : les accents': ['--ice-300', '--ice-500', '--ember-400', '--parchment-200', '--ink-900', '--ink-700'],
}
const MEANINGS = ['--success', '--warning', '--error', '--info', '--focus', '--line', '--line-strong']

const Swatches = ({ tokens }: { tokens: string[] }) => (
  <Grid min={130}>
    {tokens.map((token) => (
      <div key={token} className={styles.swatch}>
        <i style={{ background: `var(${token})` }} />
        <code>{token}</code>
      </div>
    ))}
  </Grid>
)

export const Colors = {
  name: 'Couleurs et contrastes',
  render: () => (
    <Page title="Couleurs et contrastes" intro="Un fond de nuit, de l’or patiné pour ce qui compte, de la glace pour le focus et la magie.">
      {Object.entries(PALETTES).map(([title, tokens]) => (
        <Section key={title} title={title}>
          <Swatches tokens={tokens} />
        </Section>
      ))}
      <Section title="Sémantiques" note="Une couleur ne porte jamais seule un sens : une icône ou un texte l’accompagne.">
        <Swatches tokens={MEANINGS} />
      </Section>
      <Section title="Contrastes" note="WCAG AA : 4,5 pour un texte, 3 pour le contour d’un contrôle. Un test vérifie ces paires.">
        <ContrastPairs />
      </Section>
    </Page>
  ),
}

export const Typography = {
  name: 'Typographie',
  render: () => (
    <Page title="Typographie" intro="Caesar Dressing pour les grands titres, Skranji pour tout le reste.">
      <Section title="Titres">
        <Stack gap={5}>
          <Heading level={1}>Fuir Helheim</Heading>
          <Heading level={2}>Le Jarl déchu</Heading>
          <Heading level={3}>Choisissez une amélioration</Heading>
          <Heading level={4}>Lame affûtée</Heading>
        </Stack>
      </Section>
      <Section title="Corps de texte" note="17 px et 15 px, interligne 1,5, 68 caractères par ligne au plus.">
        <Stack gap={3}>
          <Text>Les morts sans gloire marchent vers Helheim. Vous seul en cherchez la sortie, salle après salle, une hache à la main.</Text>
          <Text tone="soft">Doux : la description d’une amélioration ou d’un ennemi.</Text>
          <Text tone="muted">Discret : une aide, une légende.</Text>
          <Text tone="accent">Accent : l’objectif en cours.</Text>
          <Text size="small">Petit : « +25 % de dégâts d’attaque » — 0123456789</Text>
        </Stack>
      </Section>
      <Section title="Graisses et accents français">
        <Stack gap={3}>
          <Text>Regular 400 — àâçéèêëîïôùûüœæ ÀÂÇÉÈÊÎÔÛŒ</Text>
          <Text style={{ fontWeight: 'var(--weight-bold)' }}>Bold 700 — àâçéèêëîïôùûüœæ ÀÂÇÉÈÊÎÔÛŒ</Text>
          <Text style={{ fontFamily: 'var(--font-title)', fontSize: 'var(--size-heading)' }}>Titre — àâçéèêëîïôùûüœæ ÀÂÇÉÈÊÎÔÛŒ</Text>
        </Stack>
      </Section>
    </Page>
  ),
}

export const Spacing = {
  name: 'Espacements et grilles',
  render: () => (
    <Page title="Espacements et grilles" intro="Un pas de 4 px, et 48 px au moins pour tout ce que le pouce touche.">
      <Section title="Espacements">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((step) => (
          <div key={step} className={styles.space}>
            <i style={{ width: `var(--space-${step})` }} />
            <code>--space-{step}</code>
          </div>
        ))}
      </Section>
      <Section
        title="Grille"
        note="Le nombre de colonnes suit la largeur : une seule sur un téléphone debout, sans point de rupture à écrire."
      >
        <Grid min={240}>
          {['Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six'].map((name) => (
            <div key={name} className={styles.cell}>
              {name}
            </div>
          ))}
        </Grid>
      </Section>
      <Section title="Empilement et rangée">
        <Grid min={260}>
          <Stack gap={2}>
            <div className={styles.cell}>Haut</div>
            <div className={styles.cell}>Bas</div>
          </Stack>
          <Stack row gap={3}>
            {['Hache', 'Bouclier', 'Marteau', 'Corne'].map((name) => (
              <div key={name} className={styles.cell} style={{ padding: '0 16px' }}>
                {name}
              </div>
            ))}
          </Stack>
        </Grid>
      </Section>
    </Page>
  ),
}

export const IconsAndBorders = {
  name: 'Icônes et bordures',
  render: () => (
    <Page title="Icônes et bordures" intro="Des traits d’or gravés : ils prennent la couleur du texte et s’adaptent à toutes les tailles.">
      <Section title="Cadres" note="Purement décoratifs, dessinés en SVG : ils s’étirent sans se déformer.">
        <Grid min={220}>
          {FRAMES.map((frame, i) => (
            <Frame key={frame} frame={frame} size="l" matter={i % 2 ? 'night' : 'stone'} style={{ minHeight: 170 }}>
              <div style={{ display: 'grid', placeItems: 'center', height: 120 }}>{frame}</div>
            </Frame>
          ))}
        </Grid>
      </Section>
      <Section title="Icônes">
        <Grid min={84}>
          {(Object.keys(ICONS) as IconName[]).map((name) => (
            <div key={name} className={styles.icon}>
              <Icon name={name} size="l" />
              <code>{name}</code>
            </div>
          ))}
        </Grid>
      </Section>
      <Section title="Emblèmes">
        <Grid min={110}>
          {(Object.keys(EMBLEMS) as EmblemName[]).map((name) => (
            <div key={name} className={styles.icon}>
              <Emblem name={name} size="l" />
              <code>{name}</code>
            </div>
          ))}
        </Grid>
      </Section>
      <Section title="Rayons et élévations">
        <Grid min={150}>
          {['--radius-s', '--radius-m', '--radius-pill'].map((token) => (
            <div key={token} className={styles.shape} style={{ borderRadius: `var(${token})` }}>
              <code>{token}</code>
            </div>
          ))}
          {['--elevation-1', '--elevation-2', '--elevation-3', '--glow-ember', '--glow-ice'].map((token) => (
            <div key={token} className={styles.shape} style={{ boxShadow: `var(${token})` }}>
              <code>{token}</code>
            </div>
          ))}
        </Grid>
      </Section>
      <Section title="Séparateurs">
        <Divider />
        <Divider gem />
      </Section>
    </Page>
  ),
}
