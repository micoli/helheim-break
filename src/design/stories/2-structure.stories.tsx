import { useState } from 'react'
import {
  Breadcrumb,
  Button,
  Contents,
  Counter,
  Drawer,
  Footer,
  Grid,
  Header,
  IconButton,
  MainMenu,
  Menu,
  NavBar,
  Pagination,
  Stack,
  Tabs,
  Text,
  useNotify,
} from '../index.ts'
import { MAIN_MENU, NAV } from './nav.ts'
import styles from './Page.module.css'
import { Page } from './Page.tsx'
import { Section } from './Section.tsx'

export default { title: '2. Navigation et structure' }

const RunMenu = () => {
  const notify = useNotify()
  return (
    <Menu
      trigger={<Button icon="more">Actions</Button>}
      groups={[
        [
          { id: 'resume', label: 'Reprendre', icon: 'play', onSelect: () => notify({ title: 'La run reprend' }) },
          { id: 'mute', label: 'Couper le son', icon: 'muted', onSelect: () => notify({ title: 'Son coupé' }) },
          { id: 'share', label: 'Partager', icon: 'scroll', disabled: true },
        ],
        [
          {
            id: 'quit',
            label: 'Abandonner la run',
            icon: 'skull',
            dangerous: true,
            onSelect: () => notify({ title: 'Run abandonnée', tone: 'error' }),
          },
        ],
      ]}
    />
  )
}

const FrameAndMenus = () => {
  const [current, setCurrent] = useState('run')
  return (
    <Page
      title="En-tête, menus et pied de page"
      intro="Le cadre global : une rangée sur ordinateur, une barre sous le pouce et un tiroir sur téléphone."
    >
      <Section title="Sur ordinateur" note="La rangée de navigation disparaît sous 760 px, au profit du tiroir et de la barre du bas.">
        <Header
          brand="Helheim break"
          nav={<NavBar label="Principale" items={NAV} current={current} onNavigate={setCurrent} />}
          end={
            <Counter count={3} label="messages non lus">
              <IconButton icon="scroll" label="Messages" />
            </Counter>
          }
        />
        <Footer>
          <span>Helheim break, preuve de concept</span>
          <a href="#credits">Crédits</a>
        </Footer>
      </Section>
      <Section title="Sur téléphone">
        <div className={styles.phone}>
          <Header
            brand="Helheim break"
            start={
              <Drawer trigger={<IconButton icon="menu" label="Ouvrir le menu" />} title="Menu" closeLabel="Fermer">
                <NavBar look="list" label="Tiroir" items={NAV} current={current} onNavigate={setCurrent} />
              </Drawer>
            }
          />
          <div>
            <Text tone="soft">Le tiroir s’ouvre à gauche. La barre du bas reste à portée de pouce.</Text>
          </div>
          <NavBar look="dock" label="Barre du bas" items={NAV} current={current} onNavigate={setCurrent} />
        </div>
      </Section>
      <Section title="Menu principal" note="Droit ou incliné. Les flèches du clavier passent d’un item à l’autre.">
        <Grid min={280}>
          <MainMenu label="Menu incliné" items={MAIN_MENU} />
          <MainMenu label="Menu droit" tilted={false} items={MAIN_MENU.map((item) => ({ ...item, disabled: item.id === 'resume' }))} />
        </Grid>
      </Section>
      <Section title="Menu déroulant">
        <RunMenu />
      </Section>
    </Page>
  )
}

export const HeaderAndMenus = { name: 'En-tête, menus et pied de page', render: () => <FrameAndMenus /> }

const Finding = () => {
  const [page, setPage] = useState(4)
  return (
    <Page title="Se repérer" intro="Fil d’Ariane, onglets, pagination et sommaire.">
      <Section title="Fil d’Ariane">
        <Breadcrumb
          label="Fil d’Ariane"
          crumbs={[{ label: 'Accueil', href: '#home' }, { label: 'Améliorations', href: '#upgrades' }, { label: 'Lame affûtée' }]}
        />
      </Section>
      <Section title="Onglets" note="La rangée défile sous le doigt quand elle dépasse.">
        <Tabs
          label="Réglages"
          tabs={[
            { id: 'screen', label: 'Écran', content: <Text tone="soft">Luminosité, contraste et plein écran.</Text> },
            { id: 'controls', label: 'Commandes', content: <Text tone="soft">Taille et place des boutons tactiles.</Text> },
            { id: 'game', label: 'Jeu', content: <Text tone="soft">Difficulté et avertissements.</Text> },
            { id: 'sound', label: 'Son', content: <Text tone="soft">Musique, effets et voix.</Text> },
            { id: 'online', label: 'En ligne', content: null, disabled: true },
          ]}
        />
      </Section>
      <Section title="Pagination">
        <Pagination
          label="Pages des runs"
          previousLabel="Page précédente"
          nextLabel="Page suivante"
          page={page}
          pages={12}
          onChange={setPage}
        />
      </Section>
      <Section title="Sommaire">
        <div className={styles.aside}>
          <Contents
            title="Sur cette page"
            current="attack"
            entries={[
              { id: 'attack', label: 'Attaque' },
              { id: 'special', label: 'Spéciale' },
              { id: 'dash', label: 'Dash' },
            ]}
          />
          <Stack gap={3}>
            <Text id="attack">Attaque : trois coups qui s’enchaînent.</Text>
            <Text id="special">Spéciale : frappe tout autour, puis se recharge.</Text>
            <Text id="dash">Dash : un élan pendant lequel rien ne blesse.</Text>
          </Stack>
        </div>
      </Section>
    </Page>
  )
}

export const Wayfinding = { name: 'Fil d’Ariane, onglets, pagination, sommaire', render: () => <Finding /> }
