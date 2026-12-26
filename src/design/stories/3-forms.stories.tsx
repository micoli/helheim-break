import { useState } from 'react'
import {
  Button,
  Checkbox,
  Field,
  Grid,
  IconButton,
  PasswordInput,
  RadioGroup,
  SearchInput,
  Segments,
  Select,
  SettingRow,
  Slider,
  Stack,
  Switch,
  TextArea,
  TextInput,
  Tooltip,
} from '../index.ts'
import { Page } from './Page.tsx'
import { Section } from './Section.tsx'

export default { title: '3. Saisie et formulaires' }

const LOOKS = [
  { look: 'primary', name: 'Primaire', label: 'Nouvelle run' },
  { look: 'secondary', name: 'Secondaire', label: 'Reprendre' },
  { look: 'tertiary', name: 'Tertiaire', label: 'Voir les crédits' },
  { look: 'danger', name: 'Danger', label: 'Abandonner' },
] as const

const LoadingButton = () => {
  const [loading, setLoading] = useState(false)
  const load = () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 2500)
  }
  return (
    <Button look="primary" loading={loading} onClick={load}>
      {loading ? 'Descente en cours' : 'Appuyez pour charger'}
    </Button>
  )
}

export const Buttons = {
  name: 'Boutons',
  render: () => (
    <Page title="Boutons" intro="Un seul bouton primaire par écran. Survol, focus au clavier et appui se testent ici directement.">
      {LOOKS.map(({ look, name, label }) => (
        <Section key={look} title={name}>
          <Stack row gap={4}>
            <Button look={look}>{label}</Button>
            <Button look={look} icon="axe">
              {label}
            </Button>
            <Button look={look} disabled>
              Désactivé
            </Button>
            <Button look={look} loading>
              Chargement
            </Button>
          </Stack>
        </Section>
      ))}
      <Section title="Icône seule">
        <Stack row gap={4}>
          <Tooltip text="Pause">
            <IconButton look="framed" icon="pause" label="Pause" />
          </Tooltip>
          <IconButton look="framed" icon="gear" label="Réglages" />
          <IconButton look="framed" icon="sound" label="Son" disabled />
          <IconButton icon="close" label="Fermer" />
          <IconButton icon="more" label="Plus d’actions" />
        </Stack>
      </Section>
      <Section title="Chargement, pleine largeur et lien">
        <Stack gap={4} style={{ maxWidth: 360 }}>
          <LoadingButton />
          <Button wide icon="shield">
            Pleine largeur
          </Button>
          <Button asChild>
            <a href="#rooms">Un lien qui a l’air d’un bouton</a>
          </Button>
        </Stack>
      </Section>
    </Page>
  ),
}

const InputsPage = () => {
  const [search, setSearch] = useState('hache')
  return (
    <Page title="Champs de saisie" intro="16 px au moins : un iPhone ne zoome pas quand le champ prend le focus.">
      <Section title="Texte, mot de passe et recherche">
        <Grid min={280}>
          <Field label="Nom du héros" hint="Visible dans le classement." required>
            <TextInput placeholder="Eirik le Rouge" autoComplete="off" />
          </Field>
          <Field label="Mot de passe">
            <PasswordInput showLabel="Montrer le mot de passe" hideLabel="Cacher le mot de passe" placeholder="Huit runes au moins" />
          </Field>
          <Field label="Rechercher une amélioration">
            <SearchInput value={search} onChange={setSearch} clearLabel="Effacer" />
          </Field>
        </Grid>
      </Section>
      <Section title="Erreur et désactivé">
        <Grid min={280}>
          <Field label="Nom du clan" error="Ce nom est déjà pris.">
            <TextInput defaultValue="Les Corbeaux" />
          </Field>
          <Field label="Graine de la run" hint="Fixée au départ.">
            <TextInput defaultValue="4021987" disabled />
          </Field>
        </Grid>
      </Section>
      <Section title="Plusieurs lignes">
        <Field label="Votre saga" hint="Racontez la chute du Jarl.">
          <TextArea rows={4} placeholder="Au premier jour de l’hiver…" />
        </Field>
      </Section>
    </Page>
  )
}

export const Inputs = { name: 'Champs de saisie', render: () => <InputsPage /> }

const ChoicesPage = () => {
  const [effects, setEffects] = useState(true)
  const [warnings, setWarnings] = useState('on')
  const [volume, setVolume] = useState(70)
  return (
    <Page title="Sélections" intro="Cases, boutons radio, interrupteurs, listes, segments et curseurs. Toute la ligne réagit au doigt.">
      <Section title="Cases à cocher et boutons radio">
        <Grid min={260}>
          <div>
            <Checkbox label="Vibrations" defaultChecked />
            <Checkbox label="Sous-titres" />
            <Checkbox label="Toutes les améliorations" checked="indeterminate" />
            <Checkbox label="Mode en ligne" disabled />
          </div>
          <RadioGroup
            label="Difficulté"
            defaultValue="warrior"
            options={[
              { value: 'farmer', label: 'Fermier', hint: 'Pour découvrir les salles.' },
              { value: 'warrior', label: 'Guerrier', hint: 'L’équilibre voulu.' },
              { value: 'legend', label: 'Légende', hint: 'Battez d’abord le Jarl.', disabled: true },
            ]}
          />
        </Grid>
      </Section>
      <Section title="Liste déroulante">
        <Grid min={260}>
          <Field label="Langue">
            <Select
              defaultValue="fr"
              options={[
                { value: 'fr', label: 'Français' },
                { value: 'en', label: 'English' },
                { value: 'is', label: 'Íslenska', disabled: true },
              ]}
            />
          </Field>
          <Field label="Arme de départ" error="Choisissez une arme.">
            <Select
              placeholder="Aucune"
              options={[
                { value: 'axe', label: 'Hache' },
                { value: 'sword', label: 'Épée' },
                { value: 'hammer', label: 'Marteau' },
              ]}
            />
          </Field>
        </Grid>
      </Section>
      <Section title="Lignes de réglage" note="Interrupteur, segments, curseur et liste dans leur cadre.">
        <Stack gap={3}>
          <SettingRow label="Effets sonores">
            <Switch aria-label="Effets sonores" checked={effects} onCheckedChange={setEffects} />
          </SettingRow>
          <SettingRow label="Mode en ligne" frame="plain">
            <Switch aria-label="Mode en ligne" disabled />
          </SettingRow>
          <SettingRow label="Avertissements" frame="knot">
            <Segments
              label="Avertissements"
              value={warnings}
              onChange={setWarnings}
              options={[
                { value: 'off', label: 'Non' },
                { value: 'on', label: 'Oui' },
              ]}
            />
          </SettingRow>
          <SettingRow label="Volume" frame="chamfer" stacked>
            <Slider label="Volume" value={volume} onChange={setVolume} format={(value) => `${value} %`} />
          </SettingRow>
          <SettingRow label="Qualité" frame="double" stacked>
            <Select
              label="Qualité"
              defaultValue="high"
              options={[
                { value: 'low', label: 'Basse' },
                { value: 'high', label: 'Haute' },
              ]}
            />
          </SettingRow>
        </Stack>
      </Section>
    </Page>
  )
}

export const Choices = { name: 'Sélections', render: () => <ChoicesPage /> }
