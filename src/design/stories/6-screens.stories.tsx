import { useState } from 'react'
import {
  Button,
  Drawer,
  Frame,
  Header,
  Heading,
  IconButton,
  MainMenu,
  Meter,
  NavBar,
  Segments,
  Select,
  SettingRow,
  Slider,
  Stack,
  Switch,
  Tabs,
  Text,
} from '../index.ts'
import { MAIN_MENU, NAV } from './nav.ts'
import styles from './Page.module.css'

export default { title: '6. Écrans d’exemple' }

export const Title = {
  name: 'Titre',
  render: () => (
    <main className={styles.title}>
      <div>
        <Heading level={1}>Helheim break</Heading>
        <Text tone="soft">Dix étages, Garm aux aguets, une seule vie pour fuir Helheim.</Text>
      </div>
      <MainMenu label="Menu principal" items={MAIN_MENU} />
    </main>
  ),
}

const Display = () => {
  const [light, setLight] = useState(80)
  const [contrast, setContrast] = useState(50)
  const [shadows, setShadows] = useState('on')
  const percent = (value: number) => `${value} %`
  return (
    <div className={styles.settings}>
      <Stack gap={3}>
        <Heading level={2} look="heading">
          Affichage
        </Heading>
        <SettingRow label="Luminosité" stacked>
          <Slider label="Luminosité" value={light} onChange={setLight} format={percent} />
        </SettingRow>
        <SettingRow label="Contraste" stacked>
          <Slider label="Contraste" value={contrast} onChange={setContrast} format={percent} />
        </SettingRow>
        <SettingRow label="Ombres">
          <Segments
            label="Ombres"
            value={shadows}
            onChange={setShadows}
            options={[
              { value: 'off', label: 'Non' },
              { value: 'on', label: 'Oui' },
            ]}
          />
        </SettingRow>
        <SettingRow label="Plein écran">
          <Switch aria-label="Plein écran" defaultChecked />
        </SettingRow>
        <SettingRow label="Qualité" stacked>
          <Select
            label="Qualité"
            defaultValue="auto"
            options={[
              { value: 'auto', label: 'Automatique' },
              { value: 'low', label: 'Basse' },
              { value: 'high', label: 'Haute' },
            ]}
          />
        </SettingRow>
      </Stack>
      <Stack gap={3}>
        <Heading level={2} look="heading">
          Aperçu
        </Heading>
        <Frame frame="chamfer">
          <Stack gap={4}>
            <Text tone="soft">
              Baissez la qualité si l’image saccade : les ombres et la netteté sont réduites, jamais les avertissements.
            </Text>
            <Meter label="Santé" value={72} tone="health" detailed />
            <Meter label="Spéciale" value={100} tone="special" detailed />
          </Stack>
        </Frame>
        <Stack row gap={3}>
          <Button look="primary">Appliquer</Button>
          <Button look="tertiary">Par défaut</Button>
        </Stack>
      </Stack>
    </div>
  )
}

const SettingsScreen = () => {
  const [current, setCurrent] = useState('settings')
  return (
    <>
      <Header
        brand="Helheim break"
        start={
          <Drawer trigger={<IconButton icon="menu" label="Ouvrir le menu" />} title="Menu" closeLabel="Fermer">
            <NavBar look="list" label="Tiroir" items={NAV} current={current} onNavigate={setCurrent} />
          </Drawer>
        }
        end={<IconButton icon="close" label="Fermer les réglages" />}
      />
      <main className={styles.screen}>
        <Heading level={1} look="title">
          Réglages
        </Heading>
        <Tabs
          label="Réglages"
          tabs={[
            { id: 'screen', label: 'Écran', content: <Display /> },
            { id: 'controls', label: 'Commandes', content: <Text tone="soft">Taille et place des boutons tactiles.</Text> },
            { id: 'sound', label: 'Son', content: <Text tone="soft">Musique et effets.</Text> },
          ]}
        />
      </main>
      <div className={styles.dock}>
        <NavBar look="dock" label="Barre du bas" items={NAV} current={current} onNavigate={setCurrent} />
      </div>
    </>
  )
}

export const Settings = { name: 'Réglages', render: () => <SettingsScreen /> }
