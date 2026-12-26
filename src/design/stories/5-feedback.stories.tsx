import { useState } from 'react'
import {
  Alert,
  Banner,
  Button,
  ConfirmDialog,
  Dialog,
  Drawer,
  Field,
  Frame,
  Grid,
  List,
  Skeleton,
  Spinner,
  Stack,
  Text,
  TextInput,
  type Tone,
  useNotify,
} from '../index.ts'
import { Page } from './Page.tsx'
import { Section } from './Section.tsx'

export default { title: '5. Retours utilisateur' }

const NOTICES: { tone: Tone; name: string; title: string; text: string }[] = [
  { tone: 'info', name: 'Information', title: 'Nouvelle porte', text: 'Elle mène à un soin.' },
  { tone: 'success', name: 'Succès', title: 'Run enregistrée', text: 'Vous la retrouverez à la salle 3.' },
  { tone: 'warning', name: 'Avertissement', title: 'Santé basse', text: 'Il vous reste 12 points de vie.' },
  { tone: 'error', name: 'Erreur', title: 'Enregistrement impossible', text: 'Le stockage du téléphone est plein.' },
]

const ToastButtons = () => {
  const notify = useNotify()
  return (
    <Stack row gap={3}>
      {NOTICES.map(({ name, ...notice }) => (
        <Button key={name} onClick={() => notify(notice)}>
          {name}
        </Button>
      ))}
    </Stack>
  )
}

const MessagesPage = () => {
  const [open, setOpen] = useState(true)
  return (
    <>
      {open && (
        <Banner tone="warning" closeLabel="Fermer" onClose={() => setOpen(false)}>
          Tournez le téléphone pour voir toute la salle.
        </Banner>
      )}
      <Page title="Alertes, bandeaux et toasts" intro="L’alerte reste dans la page, le bandeau la surplombe, le toast passe.">
        <Section title="Alertes">
          <Grid min={300}>
            {NOTICES.map(({ tone, title, text }) => (
              <Alert key={tone} tone={tone} title={title}>
                {text}
              </Alert>
            ))}
          </Grid>
        </Section>
        <Section title="Toasts" note="En haut de l’écran, loin des pouces. Un glissement vers le haut les écarte.">
          <ToastButtons />
        </Section>
        <Section title="Bandeau">
          <Button disabled={open} onClick={() => setOpen(true)}>
            Afficher le bandeau
          </Button>
        </Section>
      </Page>
    </>
  )
}

export const Messages = { name: 'Alertes, bandeaux et toasts', render: () => <MessagesPage /> }

const QuitDialog = () => {
  const notify = useNotify()
  return (
    <ConfirmDialog
      trigger={<Button look="danger">Abandonner la run</Button>}
      title="Abandonner la run ?"
      text="Vos améliorations seront perdues. Helheim ne rend rien."
      confirmLabel="Abandonner"
      cancelLabel="Continuer"
      onConfirm={() => notify({ title: 'Run abandonnée', tone: 'error' })}
    />
  )
}

const UPGRADES = [
  { id: 'sharp', icon: 'sword', title: 'Lame affûtée', text: '+25 % de dégâts d’attaque' },
  { id: 'double', icon: 'boot', title: 'Double dash', text: '+1 dash en réserve' },
  { id: 'vigour', icon: 'heart', title: 'Vigueur', text: '+25 PV maximum' },
] as const

export const Overlays = {
  name: 'Modales et tiroirs',
  render: () => (
    <Page title="Modales et tiroirs" intro="Le focus y reste enfermé et revient au bouton d’origine. Échap les ferme.">
      <Section title="Modale">
        <Dialog
          trigger={<Button>Nommer le héros</Button>}
          title="Nommer le héros"
          intro="Son nom sera gravé si vous sortez de Helheim."
          closeLabel="Fermer"
          actions={[
            <Button key="save" look="primary">
              Graver
            </Button>,
          ]}
        >
          <Field label="Nom">
            <TextInput defaultValue="Eirik" autoComplete="off" />
          </Field>
        </Dialog>
      </Section>
      <Section title="Confirmation bloquante" note="Un appui à côté ne la ferme pas.">
        <QuitDialog />
      </Section>
      <Section title="Tiroirs">
        <Stack row gap={3}>
          {(
            [
              ['left', 'À gauche'],
              ['right', 'À droite'],
              ['bottom', 'En bas'],
            ] as const
          ).map(([side, name]) => (
            <Drawer key={side} side={side} trigger={<Button>{name}</Button>} title="Vos améliorations" closeLabel="Fermer">
              <List entries={[...UPGRADES]} />
            </Drawer>
          ))}
        </Stack>
      </Section>
    </Page>
  ),
}

export const Loading = {
  name: 'Chargement',
  render: () => (
    <Page title="Chargement" intro="Le spinner pour une attente courte, le squelette quand la forme du contenu est connue.">
      <Section title="Spinners">
        <Stack row gap={6}>
          <Spinner size="s" />
          <Spinner />
          <Spinner size="l" label="Les portes s’ouvrent…" />
        </Stack>
      </Section>
      <Section title="Squelettes">
        <Grid min={280}>
          <Frame aria-busy>
            <Stack gap={4}>
              <Skeleton shape="media" />
              <Skeleton shape="title" />
              <Skeleton lines={3} />
            </Stack>
          </Frame>
          <Stack row gap={4} aria-busy>
            <Skeleton shape="slot" />
            <Skeleton shape="slot" />
            <Skeleton shape="slot" />
          </Stack>
        </Grid>
        <Text tone="muted" size="small">
          La zone en attente porte aria-busy.
        </Text>
      </Section>
    </Page>
  ),
}
