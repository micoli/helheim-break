import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  Counter,
  DataTable,
  Grid,
  IconButton,
  type IconName,
  List,
  Medallion,
  Media,
  Meter,
  Parchment,
  Quote,
  Slot,
  Stack,
  StatList,
  Tag,
  Text,
  Tile,
  type Tone,
  Transcript,
} from '../index.ts'
import { Landscape } from './Landscape.tsx'
import { Page } from './Page.tsx'
import { Section } from './Section.tsx'

export default { title: '4. Contenus' }

const TILES: { icon: IconName; title: string; text: string }[] = [
  { icon: 'sword', title: 'Lame affûtée', text: '+25 % de dégâts d’attaque' },
  { icon: 'whirl', title: 'Grand cercle', text: '+30 % de rayon de la spéciale' },
  { icon: 'boot', title: 'Double dash', text: '+1 dash en réserve' },
]

const CardsPage = () => {
  const [chosen, setChosen] = useState('Grand cercle')
  const [slot, setSlot] = useState('Hache')
  return (
    <Page title="Cartes et tuiles" intro="Une carte se lit, une tuile se choisit.">
      <Section title="Cartes">
        <Grid min={290}>
          <Card title="Fureur du Jarl" subtitle="Hache de guerre ancienne" crest="axe" footer={<Button>Équiper</Button>}>
            <StatList
              stats={[
                { label: 'Dégâts', value: 54 },
                { label: 'Vitesse', value: 45 },
                { label: 'Portée', value: 57 },
                { label: 'Poids', value: 47 },
              ]}
            />
          </Card>
          <Card
            title="Le dernier drakkar"
            frame="double"
            media={
              <Media>
                <Landscape />
              </Media>
            }
          >
            <Text tone="soft">Il attend au bord du monde ceux qui sortent vivants de Helheim.</Text>
          </Card>
          <Card title="Portes de chêne" frame="fan">
            <Text tone="soft">Chaque porte montre la récompense de la salle suivante. Une fois prise, elle se referme.</Text>
          </Card>
        </Grid>
      </Section>
      <Section title="Tuiles" note="En colonne sur un téléphone debout, côte à côte au-delà de 700 px.">
        <Grid min={220}>
          {TILES.map((tile) => (
            <Tile key={tile.title} {...tile} aria-pressed={chosen === tile.title} onClick={() => setChosen(tile.title)} />
          ))}
        </Grid>
      </Section>
      <Section title="Emplacements et médaillon">
        <Stack row gap={4}>
          {(
            [
              ['Hache', 'axe', undefined, 'plain'],
              ['Bouclier', 'shield', undefined, 'knot'],
              ['Potion', 'potion', 4, 'chamfer'],
              ['Corne', 'horn', 12, 'key'],
            ] as const
          ).map(([label, icon, count, frame]) => (
            <Slot
              key={label}
              label={label}
              icon={icon}
              count={count}
              frame={frame}
              aria-pressed={slot === label}
              onClick={() => setSlot(label)}
            />
          ))}
          <Slot label="Emplacement vide" frame="fan" disabled />
          <Medallion value={4} label="Améliorations" />
        </Stack>
      </Section>
      <Section title="Jauges">
        <Stack gap={4} style={{ maxWidth: 420 }}>
          <Meter label="Santé" value={72} detailed tone="health" />
          <Meter label="Spéciale" value={45} detailed tone="special" />
          <Meter label="Garm, le chien de Helheim" value={830} max={1200} detailed tone="boss" />
        </Stack>
      </Section>
    </Page>
  )
}

export const Cards = { name: 'Cartes et tuiles', render: () => <CardsPage /> }

interface Weapon {
  name: string
  kind: string
  damage: number
  speed: number
  state: Tone
}

const WEAPONS: Weapon[] = [
  { name: 'Fureur du Jarl', kind: 'Hache', damage: 54, speed: 45, state: 'success' },
  { name: 'Croc de givre', kind: 'Épée', damage: 38, speed: 72, state: 'success' },
  { name: 'Brise-crâne', kind: 'Marteau', damage: 91, speed: 18, state: 'warning' },
  { name: 'Vieille lame', kind: 'Épée', damage: 12, speed: 60, state: 'error' },
]
const STATES: Record<Tone, string> = { success: 'Intacte', warning: 'Usée', error: 'Brisée', info: 'Inconnue' }

export const TablesAndLists = {
  name: 'Tableaux et listes',
  render: () => (
    <Page title="Tableaux et listes" intro="Sur un téléphone, le tableau défile de côté et garde sa première colonne en vue.">
      <Section title="Tableau" note="Un appui sur un en-tête trie : croissant, décroissant, puis l’ordre de départ.">
        <DataTable<Weapon>
          caption="Armes"
          rows={WEAPONS}
          idOf={({ name }) => name}
          filterLabel="Filtrer les armes"
          clearLabel="Effacer"
          emptyText="Aucune arme ne correspond."
          columns={[
            { id: 'name', header: 'Nom', value: ({ name }) => name },
            { id: 'kind', header: 'Type', value: ({ kind }) => kind },
            { id: 'damage', header: 'Dégâts', value: ({ damage }) => damage },
            { id: 'speed', header: 'Vitesse', value: ({ speed }) => speed },
            {
              id: 'state',
              header: 'État',
              value: ({ state }) => STATES[state],
              render: ({ state }) => <Badge tone={state}>{STATES[state]}</Badge>,
            },
          ]}
        />
      </Section>
      <Section title="Liste">
        <List
          entries={[
            { id: 'rusher', icon: 'axe', title: 'Fonceur', text: 'Faible, vient en groupe et frappe de près.', end: <Badge>× 12</Badge> },
            { id: 'shooter', icon: 'flame', title: 'Tireur', text: 'Garde ses distances et tire.', end: <Badge>× 5</Badge> },
            { id: 'brute', icon: 'hammer', title: 'Brute', text: 'Lente et solide, charge en ligne droite.', end: <Badge>× 2</Badge> },
          ]}
        />
      </Section>
      <Section title="Statistiques">
        <StatList
          stats={[
            { label: 'Temps', value: '8:42' },
            { label: 'Ennemis vaincus', value: 57 },
            { label: 'Salle atteinte', value: '5/6' },
          ]}
        />
      </Section>
    </Page>
  ),
}

const EditorialPage = () => {
  const [tags, setTags] = useState(['Feu', 'Givre', 'Deux mains'])
  return (
    <Page title="Badges, citations et médias" intro="Statuts, mots-clés et habillage des récits.">
      <Section title="Badges et compteurs">
        <Stack row gap={3}>
          <Badge>Rare</Badge>
          <Badge tone="success">Vaincu</Badge>
          <Badge tone="warning">Dernière vie</Badge>
          <Badge tone="error">Mort</Badge>
          <Badge tone="info">Nouveau</Badge>
          <Counter count={7} label="messages non lus">
            <IconButton icon="scroll" label="Messages" />
          </Counter>
          <Counter count={140} label="gemmes">
            <IconButton icon="gem" label="Gemmes" />
          </Counter>
        </Stack>
      </Section>
      <Section title="Tags">
        <Stack row gap={3}>
          <Tag label="Hache" />
          {tags.map((tag) => (
            <Tag key={tag} label={tag} removeLabel={`Retirer ${tag}`} onRemove={() => setTags(tags.filter((each) => each !== tag))} />
          ))}
        </Stack>
      </Section>
      <Section title="Citation et parchemin">
        <Grid min={300}>
          <Quote author="La gardienne du pont" source="première salle">
            Nul ne repasse ce pont. Mais toi, tu marches encore comme un vivant.
          </Quote>
          <Parchment>
            <p>Kjartan,</p>
            <p>La mer m’appelle au loin, mais mon cœur reste à terre. Attends-moi sur la rive, quand la marée tournera.</p>
            <p>— Eirwen</p>
          </Parchment>
        </Grid>
      </Section>
      <Section title="Média et transcription">
        <Grid min={300}>
          <Media caption="Le dernier drakkar, au bord du monde.">
            <Landscape />
          </Media>
          <Transcript
            title="Transcription"
            lines={[
              { time: '0:04', speaker: 'Le Jarl', text: 'Tu as brisé cinq portes. La sixième est la mienne.' },
              { time: '0:11', speaker: 'Le héros', text: 'Alors écarte-toi, ou tombe avec elle.' },
              { time: '0:15', speaker: 'Le Jarl', text: 'Je suis déjà tombé.' },
            ]}
          />
        </Grid>
      </Section>
    </Page>
  )
}

export const Editorial = { name: 'Badges, citations et médias', render: () => <EditorialPage /> }
